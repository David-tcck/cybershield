package domain

import "testing"

func TestParseSeverity(t *testing.T) {
	cases := map[string]Severity{"CRITICAL": SevCritical, "high": SevHigh, " Medium ": SevMedium, "informational": SevInfo, "": SevInfo}
	for in, want := range cases {
		got, err := ParseSeverity(in)
		if err != nil || got != want {
			t.Errorf("ParseSeverity(%q) = %q, %v; want %q", in, got, err, want)
		}
	}
	if _, err := ParseSeverity("urgent"); err == nil {
		t.Error("expected error for unknown severity")
	}
	if !(SevCritical.Rank() > SevHigh.Rank() && SevHigh.Rank() > SevInfo.Rank()) {
		t.Error("severity ranks out of order")
	}
}

func TestAlertTransitions(t *testing.T) {
	allowed := [][2]AlertStatus{
		{AlertNew, AlertInProgress}, {AlertNew, AlertFalsePositive}, {AlertInProgress, AlertResolved},
		{AlertResolved, AlertInProgress}, {AlertFalsePositive, AlertInProgress},
	}
	for _, p := range allowed {
		if !p[0].CanTransition(p[1]) {
			t.Errorf("%s -> %s should be allowed", p[0], p[1])
		}
	}
	denied := [][2]AlertStatus{{AlertResolved, AlertNew}, {AlertInProgress, AlertNew}, {AlertResolved, AlertFalsePositive}, {AlertNew, AlertNew}}
	for _, p := range denied {
		if p[0].CanTransition(p[1]) {
			t.Errorf("%s -> %s should be denied", p[0], p[1])
		}
	}
}

func TestIncidentTransitions(t *testing.T) {
	if !IncOpen.CanTransition(IncInvestigating) || !IncInvestigating.CanTransition(IncContained) ||
		!IncContained.CanTransition(IncResolved) || !IncResolved.CanTransition(IncClosed) {
		t.Error("happy path should be allowed")
	}
	if IncClosed.CanTransition(IncOpen) || IncClosed.CanTransition(IncInvestigating) {
		t.Error("closed is terminal")
	}
	if IncOpen.CanTransition(IncClosed) {
		t.Error("open cannot jump to closed")
	}
}
