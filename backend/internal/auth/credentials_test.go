package auth

import (
	"strings"
	"testing"
	"time"
)

func TestPasswordHashing(t *testing.T) {
	Iterations = 1000
	h, err := HashPassword("correct horse battery")
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(h, "correct") || !strings.HasPrefix(h, "pbkdf2-sha256$1000$") {
		t.Fatalf("bad hash format %q", h)
	}
	h2, _ := HashPassword("correct horse battery")
	if h == h2 {
		t.Error("salts must differ")
	}
	if !VerifyPassword(h, "correct horse battery") || VerifyPassword(h, "wrong") || VerifyPassword("garbage", "x") || VerifyPassword("", "") {
		t.Error("verify wrong")
	}
}

func TestSourceToken(t *testing.T) {
	tok, hash, prefix := NewSourceToken()
	if !strings.HasPrefix(tok, "csk_") || len(tok) != 52 || hash != HashToken(tok) || !strings.HasPrefix(tok, prefix) || len(prefix) != 12 {
		t.Errorf("token=%q hash=%q prefix=%q", tok, hash, prefix)
	}
}

func TestLimiter(t *testing.T) {
	now := time.Unix(1000, 0)
	l := NewLimiter(3, time.Minute)
	l.SetClock(func() time.Time { return now })
	for i := 0; i < 3; i++ {
		if ok, _ := l.Allow("k"); !ok {
			t.Fatal("should allow")
		}
	}
	ok, wait := l.Allow("k")
	if ok || wait != time.Minute {
		t.Fatalf("should block with 1m wait, got %v %v", ok, wait)
	}
	if b, _ := l.Blocked("k"); !b {
		t.Error("Blocked should be true")
	}
	if ok, _ := l.Allow("other"); !ok {
		t.Error("keys are independent")
	}
	now = now.Add(61 * time.Second)
	if ok, _ := l.Allow("k"); !ok {
		t.Error("window should reset")
	}
	l.Reset("k")
	if ok, _ := l.AllowN("k", 3); !ok {
		t.Error("reset should clear")
	}
}
