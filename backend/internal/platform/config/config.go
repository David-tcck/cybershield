// Package config loads service configuration from environment variables.
package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"
)

// Common holds settings shared by every binary.
type Common struct {
	Service     string
	Version     string
	Env         string // local | dev | prod
	LogLevel    string
	HTTPAddr    string
	ShutdownTTL time.Duration

	PostgresURL      string
	RedisAddr        string
	KafkaBrokers     []string
	OpenSearchURL    string
	ReadyCheckTTL    time.Duration
	MaxBodyBytes     int64
	MaxBatchBodySize int64
}

// LoadCommon reads shared settings. defaultAddr is the service's default listen address.
func LoadCommon(service, defaultAddr string) (Common, error) {
	c := Common{
		Service:          service,
		Version:          String("APP_VERSION", "dev"),
		Env:              String("APP_ENV", "local"),
		LogLevel:         String("LOG_LEVEL", "info"),
		HTTPAddr:         String(strings.ToUpper(strings.ReplaceAll(service, "-", "_"))+"_HTTP_ADDR", defaultAddr),
		PostgresURL:      String("POSTGRES_URL", ""),
		RedisAddr:        String("REDIS_ADDR", ""),
		KafkaBrokers:     List("KAFKA_BROKERS", nil),
		OpenSearchURL:    String("OPENSEARCH_URL", ""),
		MaxBodyBytes:     1 << 20,
		MaxBatchBodySize: 5 << 20,
	}
	var err error
	if c.ShutdownTTL, err = Duration("SHUTDOWN_TIMEOUT", 15*time.Second); err != nil {
		return c, err
	}
	if c.ReadyCheckTTL, err = Duration("READY_CHECK_TIMEOUT", 2*time.Second); err != nil {
		return c, err
	}
	switch c.Env {
	case "local", "dev", "test", "prod":
	default:
		return c, fmt.Errorf("APP_ENV must be one of local|dev|test|prod, got %q", c.Env)
	}
	return c, nil
}

// String returns the env var or def when unset/empty.
func String(key, def string) string {
	if v, ok := os.LookupEnv(key); ok && strings.TrimSpace(v) != "" {
		return strings.TrimSpace(v)
	}
	return def
}

// List splits a comma-separated env var, dropping empty items.
func List(key string, def []string) []string {
	raw := String(key, "")
	if raw == "" {
		return def
	}
	var out []string
	for _, p := range strings.Split(raw, ",") {
		if p = strings.TrimSpace(p); p != "" {
			out = append(out, p)
		}
	}
	return out
}

// Duration parses a Go duration string (e.g. "15s").
func Duration(key string, def time.Duration) (time.Duration, error) {
	raw := String(key, "")
	if raw == "" {
		return def, nil
	}
	d, err := time.ParseDuration(raw)
	if err != nil {
		return 0, fmt.Errorf("%s: invalid duration %q: %w", key, raw, err)
	}
	return d, nil
}

// Int parses an integer env var.
func Int(key string, def int) (int, error) {
	raw := String(key, "")
	if raw == "" {
		return def, nil
	}
	n, err := strconv.Atoi(raw)
	if err != nil {
		return 0, fmt.Errorf("%s: invalid integer %q: %w", key, raw, err)
	}
	return n, nil
}

// Bool parses a boolean env var.
func Bool(key string, def bool) (bool, error) {
	raw := String(key, "")
	if raw == "" {
		return def, nil
	}
	b, err := strconv.ParseBool(raw)
	if err != nil {
		return false, fmt.Errorf("%s: invalid bool %q: %w", key, raw, err)
	}
	return b, nil
}
