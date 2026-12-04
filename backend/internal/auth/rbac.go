// Package auth contains authentication helpers and the RBAC policy.
package auth

// Role of a user (PRD §3).
type Role string

const (
	RoleAdmin   Role = "admin"
	RoleAnalyst Role = "analyst"
	RoleViewer  Role = "viewer"
)

// Valid reports whether r is a known role.
func (r Role) Valid() bool {
	switch r {
	case RoleAdmin, RoleAnalyst, RoleViewer:
		return true
	}
	return false
}

// Permission is an action checked server-side on every protected route.
type Permission string

const (
	PermViewSecurityData Permission = "security:view"   // dashboard, events, alerts, incidents
	PermEditAlerts       Permission = "alerts:edit"     // status, assign, notes, link
	PermEditIncidents    Permission = "incidents:edit"  // create, update, link, notes
	PermUseAI            Permission = "ai:use"          // copilot summaries/chat
	PermManageRules      Permission = "rules:manage"    // create/edit/enable/test rules
	PermManageSources    Permission = "sources:manage"  // data sources and tokens
	PermManageUsers      Permission = "users:manage"    // users and roles
	PermViewAudit        Permission = "audit:view"      // audit logs
	PermViewSystemHealth Permission = "system:view"     // system health
	PermManageSettings   Permission = "settings:manage" // AI provider settings etc.
	PermViewRules        Permission = "rules:view"
)

var policy = map[Role]map[Permission]bool{
	RoleViewer:  set(PermViewSecurityData, PermViewRules),
	RoleAnalyst: set(PermViewSecurityData, PermViewRules, PermEditAlerts, PermEditIncidents, PermUseAI),
	RoleAdmin: set(PermViewSecurityData, PermViewRules, PermEditAlerts, PermEditIncidents, PermUseAI,
		PermManageRules, PermManageSources, PermManageUsers, PermViewAudit, PermViewSystemHealth, PermManageSettings),
}

func set(ps ...Permission) map[Permission]bool {
	m := make(map[Permission]bool, len(ps))
	for _, p := range ps {
		m[p] = true
	}
	return m
}

// Options carries runtime toggles that change the policy.
type Options struct {
	// ViewerAI lets read-only viewers use the Copilot (PRD §3.1, admin-controlled).
	ViewerAI bool
}

// Can reports whether role r holds permission p.
func Can(r Role, p Permission, opt Options) bool {
	if r == RoleViewer && p == PermUseAI {
		return opt.ViewerAI
	}
	return policy[r][p]
}
