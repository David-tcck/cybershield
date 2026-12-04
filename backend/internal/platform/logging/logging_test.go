package logging

import (
	"bytes"
	"strings"
	"testing"
)

func TestSensitiveAttributesAreRedacted(t *testing.T) {
	var buf bytes.Buffer
	l := New(&buf, "svc", "v1", "info")
	l.Info("login", "password", "hunter2", "ingest_token", "csk_abc", "Authorization", "Bearer x", "user", "alice")
	out := buf.String()
	for _, secret := range []string{"hunter2", "csk_abc", "Bearer x"} {
		if strings.Contains(out, secret) {
			t.Errorf("secret %q leaked: %s", secret, out)
		}
	}
	if !strings.Contains(out, `"user":"alice"`) || !strings.Contains(out, `"service":"svc"`) {
		t.Errorf("expected normal fields: %s", out)
	}
}
