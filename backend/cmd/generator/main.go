// Command generator sends synthetic security telemetry to CyberShield for
// demos and tests. It only produces JSON events describing simulated
// activity; it performs no scanning, login attempts or network attacks.
//
//	go run ./cmd/generator -scenario all
package main

import (
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"math/rand/v2"
	"net/http"
	"net/http/cookiejar"
	"os"
	"time"
)

type event map[string]any

func at(now time.Time, secondsAgo float64) string {
	return now.Add(-time.Duration(secondsAgo * float64(time.Second))).UTC().Format(time.RFC3339Nano)
}

// Scenarios returns named synthetic datasets (PRD §13.5, §15). All IPs are
// from documentation ranges (RFC 5737) or private ranges.
func Scenarios(now time.Time) map[string][]event {
	s := map[string][]event{}

	var benign []event
	users := []string{"alice", "bob", "carol", "dave", "erin"}
	for i := 0; i < 120; i++ {
		ip := fmt.Sprintf("10.0.%d.%d", rand.IntN(4), 10+rand.IntN(200))
		switch i % 4 {
		case 0:
			benign = append(benign, event{"event_type": "auth.login.success", "occurred_at": at(now, 600-float64(i)*4), "src_ip": ip,
				"username": users[i%len(users)], "action": "allow", "severity": "info", "message": "user logged in", "seq": i})
		case 1:
			benign = append(benign, event{"event_type": "auth.login.failure", "occurred_at": at(now, 600-float64(i)*4), "src_ip": ip,
				"username": users[i%len(users)], "action": "deny", "severity": "low", "message": "wrong password", "seq": i})
		default:
			benign = append(benign, event{"event_type": "net.connection", "occurred_at": at(now, 600-float64(i)*4), "src_ip": ip, "dst_ip": "10.0.9.10",
				"dst_port": []int{443, 80, 5432}[i%3], "protocol": "tcp", "action": "allow", "severity": "info", "seq": i})
		}
	}
	s["benign"] = benign

	var brute []event
	targets := []string{"admin", "root", "alice", "administrator"}
	for i := 0; i < 15; i++ {
		brute = append(brute, event{"event_type": "auth.login.failure", "occurred_at": at(now, 45-float64(i)*3), "src_ip": "203.0.113.10",
			"dst_ip": "10.0.9.20", "dst_port": 22, "username": targets[i%len(targets)], "action": "deny", "protocol": "ssh", "severity": "medium",
			"message": "Failed password for " + targets[i%len(targets)], "seq": i})
	}
	s["brute-force"] = brute

	var scan []event
	for i := 0; i < 30; i++ {
		scan = append(scan, event{"event_type": "net.connection", "occurred_at": at(now, 30-float64(i)), "src_ip": "198.51.100.23",
			"dst_ip": "10.0.9.30", "dst_port": 20 + i, "protocol": "tcp", "action": "deny", "severity": "low", "message": "connection attempt", "seq": i})
	}
	s["port-scan"] = scan

	var spike []event
	for i := 0; i < 30; i++ { // baseline: one connection every 10 s for 5 minutes
		spike = append(spike, event{"event_type": "net.connection", "occurred_at": at(now, 340-float64(i)*10), "src_ip": "192.0.2.50",
			"dst_ip": "10.0.9.40", "dst_port": 443, "protocol": "tcp", "action": "allow", "severity": "info", "seq": i})
	}
	for i := 0; i < 250; i++ { // spike: 250 connections in the last 25 s
		spike = append(spike, event{"event_type": "net.connection", "occurred_at": at(now, 25-float64(i)*0.1), "src_ip": "192.0.2.50",
			"dst_ip": "10.0.9.40", "dst_port": 443, "protocol": "tcp", "action": "allow", "severity": "info", "seq": 1000 + i})
	}
	s["traffic-spike"] = spike

	var denied []event
	for i := 0; i < 7; i++ {
		denied = append(denied, event{"event_type": "access.denied", "occurred_at": at(now, 60-float64(i)*8), "src_ip": "10.0.2.77",
			"username": "bob", "action": "deny", "severity": "medium", "message": "access denied to /admin/export", "resource": "/admin/export", "seq": i})
	}
	s["access-denied"] = denied

	var fp []event
	for i := 0; i < 12; i++ { // benign: a test service account with an expired password
		fp = append(fp, event{"event_type": "auth.login.failure", "occurred_at": at(now, 110-float64(i)*9), "src_ip": "10.20.30.40",
			"username": "svc-backup-test", "action": "deny", "severity": "low", "message": "password expired for test account svc-backup-test", "seq": i})
	}
	s["false-positive"] = fp
	return s
}

var order = []string{"benign", "brute-force", "port-scan", "traffic-spike", "access-denied", "false-positive"}

type client struct {
	base string
	http *http.Client
	csrf string
}

func (c *client) do(method, path string, token string, body, out any) error {
	var rd io.Reader
	if body != nil {
		b, _ := json.Marshal(body)
		rd = bytes.NewReader(b)
	}
	req, err := http.NewRequest(method, c.base+path, rd)
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	} else if c.csrf != "" {
		req.Header.Set("X-CSRF-Token", c.csrf)
	}
	resp, err := c.http.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	raw, _ := io.ReadAll(resp.Body)
	if resp.StatusCode >= 300 {
		return fmt.Errorf("%s %s: HTTP %d: %s", method, path, resp.StatusCode, raw)
	}
	if out != nil {
		return json.Unmarshal(raw, out)
	}
	return nil
}

func main() {
	api := flag.String("api", "http://localhost:8080", "CyberShield base URL")
	scenario := flag.String("scenario", "all", "benign | brute-force | port-scan | traffic-spike | access-denied | false-positive | all")
	email := flag.String("email", "admin@cybershield.local", "admin account used to create the data source")
	password := flag.String("password", os.Getenv("CS_ADMIN_PASSWORD"), "admin password (or CS_ADMIN_PASSWORD); defaults to the local demo password")
	token := flag.String("token", os.Getenv("CS_TOKEN"), "existing ingestion token (skips login and data-source creation)")
	flag.Parse()
	if *password == "" {
		*password = "admin-demo-local-1"
	}
	all := Scenarios(time.Now())
	names := order
	if *scenario != "all" {
		if _, ok := all[*scenario]; !ok {
			fmt.Fprintln(os.Stderr, "unknown scenario:", *scenario)
			os.Exit(2)
		}
		names = []string{*scenario}
	}
	jar, _ := cookiejar.New(nil)
	c := &client{base: *api, http: &http.Client{Jar: jar, Timeout: 30 * time.Second}}
	fail := func(err error) {
		fmt.Fprintln(os.Stderr, "error:", err)
		os.Exit(1)
	}
	if *token == "" {
		var me struct {
			CSRF string `json:"csrf_token"`
		}
		if err := c.do("POST", "/api/v1/auth/login", "", map[string]string{"email": *email, "password": *password}, &me); err != nil {
			fail(err)
		}
		c.csrf = me.CSRF
		var src struct {
			Token string `json:"token"`
		}
		name := "synthetic-generator-" + time.Now().Format("150405")
		if err := c.do("POST", "/api/v1/data-sources", "", map[string]string{"name": name, "type": "synthetic", "description": "Created by cmd/generator"}, &src); err != nil {
			fail(err)
		}
		*token = src.Token
		fmt.Println("created data source", name)
	}
	for _, n := range names {
		evs := all[n]
		for i := 0; i < len(evs); i += 500 {
			var res struct{ Accepted, Rejected int }
			if err := c.do("POST", "/api/v1/ingest/events/batch", *token, map[string]any{"events": evs[i:min(i+500, len(evs))]}, &res); err != nil {
				fail(err)
			}
			fmt.Printf("%-15s accepted=%d rejected=%d\n", n, res.Accepted, res.Rejected)
		}
	}
}
