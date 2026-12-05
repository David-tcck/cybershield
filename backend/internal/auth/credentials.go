package auth

import (
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Iterations for PBKDF2-HMAC-SHA256 (OWASP 2023 recommendation: 600,000).
// Tests lower it for speed. See ADR-0005 for why PBKDF2 (stdlib) is used.
var Iterations = 600_000

const hashPrefix = "pbkdf2-sha256"

// HashPassword returns "pbkdf2-sha256$<iter>$<salt>$<hash>" (base64, no padding).
func HashPassword(pw string) (string, error) {
	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}
	dk, err := pbkdf2.Key(sha256.New, pw, salt, Iterations, 32)
	if err != nil {
		return "", err
	}
	e := base64.RawStdEncoding
	return fmt.Sprintf("%s$%d$%s$%s", hashPrefix, Iterations, e.EncodeToString(salt), e.EncodeToString(dk)), nil
}

// VerifyPassword checks pw against an encoded hash in constant time.
func VerifyPassword(encoded, pw string) bool {
	parts := strings.Split(encoded, "$")
	if len(parts) != 4 || parts[0] != hashPrefix {
		return false
	}
	iter, err := strconv.Atoi(parts[1])
	if err != nil || iter < 1 || iter > 10_000_000 {
		return false
	}
	e := base64.RawStdEncoding
	salt, err1 := e.DecodeString(parts[2])
	want, err2 := e.DecodeString(parts[3])
	if err1 != nil || err2 != nil {
		return false
	}
	got, err := pbkdf2.Key(sha256.New, pw, salt, iter, len(want))
	return err == nil && subtle.ConstantTimeCompare(got, want) == 1
}

// ValidatePassword enforces a minimal policy for accounts created in the UI.
func ValidatePassword(pw string) error {
	if len(pw) < 10 || len(pw) > 256 {
		return errors.New("must be between 10 and 256 characters")
	}
	return nil
}

// RandomToken returns n random bytes hex-encoded.
func RandomToken(n int) string {
	b := make([]byte, n)
	if _, err := rand.Read(b); err != nil {
		panic(err) // crypto/rand failure is unrecoverable
	}
	return hex.EncodeToString(b)
}

// HashToken returns the SHA-256 hex of a session or ingestion token. Tokens
// are high-entropy random values, so a fast hash is appropriate at rest.
func HashToken(t string) string {
	h := sha256.Sum256([]byte(t))
	return hex.EncodeToString(h[:])
}

// SourceTokenPrefix marks data-source ingestion tokens.
const SourceTokenPrefix = "csk_"

// NewSourceToken returns (plaintext token, hash, display prefix).
func NewSourceToken() (token, hash, prefix string) {
	token = SourceTokenPrefix + RandomToken(24)
	return token, HashToken(token), token[:12]
}

// Limiter is a fixed-window in-memory rate limiter (per key). A Redis
// implementation replaces it when services run as multiple replicas.
type Limiter struct {
	mu     sync.Mutex
	max    int
	window time.Duration
	hits   map[string]*bucket
	now    func() time.Time
}

type bucket struct {
	n     int
	reset time.Time
}

// NewLimiter allows max events per window per key.
func NewLimiter(max int, window time.Duration) *Limiter {
	return &Limiter{max: max, window: window, hits: map[string]*bucket{}, now: time.Now}
}

// SetClock overrides the time source (tests).
func (l *Limiter) SetClock(f func() time.Time) { l.now = f }

// AllowN consumes n units for key. It returns false and the wait time when over the limit.
func (l *Limiter) AllowN(key string, n int) (bool, time.Duration) {
	l.mu.Lock()
	defer l.mu.Unlock()
	now := l.now()
	b := l.hits[key]
	if b == nil || !now.Before(b.reset) {
		if len(l.hits) > 50000 {
			for k, v := range l.hits {
				if !now.Before(v.reset) {
					delete(l.hits, k)
				}
			}
		}
		b = &bucket{reset: now.Add(l.window)}
		l.hits[key] = b
	}
	if b.n+n > l.max {
		return false, b.reset.Sub(now)
	}
	b.n += n
	return true, 0
}

// Allow consumes one unit.
func (l *Limiter) Allow(key string) (bool, time.Duration) { return l.AllowN(key, 1) }

// Blocked reports whether key is already at its limit, without consuming.
func (l *Limiter) Blocked(key string) (bool, time.Duration) {
	l.mu.Lock()
	defer l.mu.Unlock()
	now := l.now()
	if b := l.hits[key]; b != nil && now.Before(b.reset) && b.n >= l.max {
		return true, b.reset.Sub(now)
	}
	return false, 0
}

// Reset clears key (e.g. after a successful login).
func (l *Limiter) Reset(key string) {
	l.mu.Lock()
	delete(l.hits, key)
	l.mu.Unlock()
}
