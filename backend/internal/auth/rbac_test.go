package auth

import "testing"

func TestPolicyMatrix(t *testing.T) {
	type row struct {
		perm                   Permission
		viewer, analyst, admin bool
	}
	matrix := []row{
		{PermViewSecurityData, true, true, true},
		{PermViewRules, true, true, true},
		{PermEditAlerts, false, true, true},
		{PermEditIncidents, false, true, true},
		{PermUseAI, false, true, true},
		{PermManageRules, false, false, true},
		{PermManageSources, false, false, true},
		{PermManageUsers, false, false, true},
		{PermViewAudit, false, false, true},
		{PermViewSystemHealth, false, false, true},
		{PermManageSettings, false, false, true},
	}
	for _, r := range matrix {
		for role, want := range map[Role]bool{RoleViewer: r.viewer, RoleAnalyst: r.analyst, RoleAdmin: r.admin} {
			if got := Can(role, r.perm, Options{}); got != want {
				t.Errorf("Can(%s, %s) = %v, want %v", role, r.perm, got, want)
			}
		}
	}
}

func TestViewerAIToggle(t *testing.T) {
	if !Can(RoleViewer, PermUseAI, Options{ViewerAI: true}) {
		t.Error("viewer AI should be allowed when enabled by admin")
	}
	if Can(RoleViewer, PermEditAlerts, Options{ViewerAI: true}) {
		t.Error("toggle must not grant other permissions")
	}
}

func TestUnknownRoleHasNoPermissions(t *testing.T) {
	if Role("root").Valid() || Can(Role("root"), PermViewSecurityData, Options{}) {
		t.Error("unknown roles must be denied")
	}
}
