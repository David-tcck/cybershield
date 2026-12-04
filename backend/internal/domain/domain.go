// Package domain holds core types and pure business rules. It imports no
// other internal package.
package domain

import (
	"fmt"
	"strings"
)

// Severity of an event, alert or incident.
type Severity string

const (
	SevCritical Severity = "critical"
	SevHigh     Severity = "high"
	SevMedium   Severity = "medium"
	SevLow      Severity = "low"
	SevInfo     Severity = "info"
)

var severityRank = map[Severity]int{SevInfo: 0, SevLow: 1, SevMedium: 2, SevHigh: 3, SevCritical: 4}

// ParseSeverity accepts case-insensitive names and common aliases.
func ParseSeverity(s string) (Severity, error) {
	switch strings.ToLower(strings.TrimSpace(s)) {
	case "critical", "crit":
		return SevCritical, nil
	case "high":
		return SevHigh, nil
	case "medium", "med", "moderate":
		return SevMedium, nil
	case "low":
		return SevLow, nil
	case "info", "informational", "":
		return SevInfo, nil
	}
	return "", fmt.Errorf("unknown severity %q", s)
}

// Rank orders severities (higher = more severe).
func (s Severity) Rank() int { return severityRank[s] }

// Valid reports whether s is a known severity.
func (s Severity) Valid() bool { _, ok := severityRank[s]; return ok }

// AlertStatus is the alert lifecycle state (FR-ALERT-003).
type AlertStatus string

const (
	AlertNew           AlertStatus = "new"
	AlertInProgress    AlertStatus = "in_progress"
	AlertResolved      AlertStatus = "resolved"
	AlertFalsePositive AlertStatus = "false_positive"
)

var alertTransitions = map[AlertStatus][]AlertStatus{
	AlertNew:           {AlertInProgress, AlertResolved, AlertFalsePositive},
	AlertInProgress:    {AlertResolved, AlertFalsePositive},
	AlertResolved:      {AlertInProgress},
	AlertFalsePositive: {AlertInProgress},
}

// CanTransition reports whether from → to is allowed.
func (from AlertStatus) CanTransition(to AlertStatus) bool {
	return contains(alertTransitions[from], to)
}

// IncidentStatus is the incident lifecycle state (FR-INC-003).
// "contained" is a workflow label only; it does not imply any blocking (FR-INC-007).
type IncidentStatus string

const (
	IncOpen          IncidentStatus = "open"
	IncInvestigating IncidentStatus = "investigating"
	IncContained     IncidentStatus = "contained"
	IncResolved      IncidentStatus = "resolved"
	IncClosed        IncidentStatus = "closed"
)

var incidentTransitions = map[IncidentStatus][]IncidentStatus{
	IncOpen:          {IncInvestigating, IncResolved},
	IncInvestigating: {IncContained, IncResolved},
	IncContained:     {IncInvestigating, IncResolved},
	IncResolved:      {IncInvestigating, IncClosed},
	IncClosed:        {},
}

// CanTransition reports whether from → to is allowed.
func (from IncidentStatus) CanTransition(to IncidentStatus) bool {
	return contains(incidentTransitions[from], to)
}

func contains[T comparable](xs []T, x T) bool {
	for _, v := range xs {
		if v == x {
			return true
		}
	}
	return false
}
