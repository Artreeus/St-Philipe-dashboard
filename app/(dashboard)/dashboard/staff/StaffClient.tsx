"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Modal } from "@/components/ui/Modal"
import { Input, Select } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Plus, Pencil, KeyRound, ToggleLeft, ToggleRight, UserPlus, Link2Off } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  phone?: string | null
  isActive: boolean
  isExtra: boolean
  lastLoginAt: string | null
  role: { id: number; name: string }
  org?: { name: string } | null
}
interface Role { id: number; name: string }

const ROLE_COLORS: Record<string, string> = {
  SUPER_ADMIN: "destructive", ADMIN: "primary", TEACHER: "secondary",
  ACCOUNTANT: "accent", RECEPTIONIST: "warning", SMS_MANAGER: "success", READ_ONLY: "inactive",
}

export function StaffClient({
  users: initial,
  roles,
  currentUserId,
  isSuperAdmin,
}: {
  users: User[]
  roles: Role[]
  currentUserId: string
  isSuperAdmin?: boolean
}) {
  const router = useRouter()
  const [users, setUsers] = useState(initial)
  const [acting, setActing] = useState<string | null>(null)

  // Create modal
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [newPhone, setNewPhone] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [newRoleId, setNewRoleId] = useState<number>(roles[0]?.id ?? 0)
  const [createError, setCreateError] = useState("")
  const [creating, setCreating] = useState(false)

  // Edit modal
  const [editUser, setEditUser] = useState<User | null>(null)
  const [editName, setEditName] = useState("")
  const [editPhone, setEditPhone] = useState("")
  const [editRoleId, setEditRoleId] = useState<number>(0)
  const [editActive, setEditActive] = useState(true)
  const [editError, setEditError] = useState("")
  const [editing, setEditing] = useState(false)

  // Reset password modal
  const [resetUser, setResetUser] = useState<User | null>(null)
  const [newPwd, setNewPwd] = useState("")
  const [resetting, setResetting] = useState(false)
  const [resetError, setResetError] = useState("")

  // Assign existing user modal
  const [showAssign, setShowAssign] = useState(false)
  const [availableUsers, setAvailableUsers] = useState<User[]>([])
  const [assignSearch, setAssignSearch] = useState("")
  const [assignLoading, setAssignLoading] = useState(false)
  const [assignError, setAssignError] = useState("")
  const [assigning, setAssigning] = useState<string | null>(null)

  async function openAssign() {
    setShowAssign(true)
    setAssignSearch("")
    setAssignError("")
    setAssignLoading(true)
    const res = await fetch("/api/users?mode=available")
    const data = await res.json()
    setAssignLoading(false)
    if (res.ok) setAvailableUsers(data)
  }

  async function handleAssign(userId: string) {
    setAssigning(userId)
    setAssignError("")
    const res = await fetch(`/api/users/${userId}/assign-to-org`, { method: "POST" })
    const data = await res.json()
    setAssigning(null)
    if (!res.ok) { setAssignError(data.error ?? "Failed to assign"); return }
    const added = availableUsers.find(u => u.id === userId)
    if (added) {
      setUsers(prev => [{ ...added, isExtra: true }, ...prev])
      setAvailableUsers(prev => prev.filter(u => u.id !== userId))
    }
  }

  async function handleUnassign(user: User) {
    setActing(user.id)
    const res = await fetch(`/api/users/${user.id}/assign-to-org`, { method: "DELETE" })
    setActing(null)
    if (res.ok) setUsers(prev => prev.filter(u => u.id !== user.id))
  }

  async function createUser() {
    if (!newName || !newEmail || !newPassword) { setCreateError("All fields required"); return }
    setCreating(true); setCreateError("")
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, email: newEmail, phone: newPhone, password: newPassword, roleId: newRoleId }),
    })
    const data = await res.json()
    setCreating(false)
    if (!res.ok) { setCreateError(data.error ?? "Failed"); return }
    setUsers(prev => [data, ...prev])
    setShowCreate(false); setNewName(""); setNewEmail(""); setNewPhone(""); setNewPassword("")
  }

  async function saveEdit() {
    if (!editUser) return
    setEditing(true); setEditError("")
    const res = await fetch(`/api/users/${editUser.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, phone: editPhone, roleId: editRoleId, isActive: editActive }),
    })
    const data = await res.json()
    setEditing(false)
    if (!res.ok) { setEditError(data.error ?? "Failed"); return }
    setUsers(prev => prev.map(u => u.id === editUser.id ? { ...data, isExtra: editUser.isExtra } : u))
    setEditUser(null)
    router.refresh()
  }

  async function resetPassword() {
    if (!resetUser || !newPwd) return
    setResetting(true); setResetError("")
    const res = await fetch(`/api/users/${resetUser.id}/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPwd }),
    })
    setResetting(false)
    if (!res.ok) { setResetError("Failed to reset password"); return }
    setResetUser(null); setNewPwd("")
  }

  async function toggleActive(user: User) {
    setActing(user.id)
    const res = await fetch(`/api/users/${user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !user.isActive }),
    })
    const data = await res.json()
    setActing(null)
    if (res.ok) setUsers(prev => prev.map(u => u.id === user.id ? { ...data, isExtra: user.isExtra } : u))
  }

  const filteredAvailable = availableUsers.filter(u =>
    !assignSearch || u.name.toLowerCase().includes(assignSearch.toLowerCase()) || u.email.toLowerCase().includes(assignSearch.toLowerCase())
  )

  return (
    <div>
      <div className="flex justify-end gap-2 mb-4">
        {isSuperAdmin && (
          <Button size="sm" variant="outline" onClick={openAssign}>
            <UserPlus className="w-4 h-4" /> Assign Existing User
          </Button>
        )}
        <Button size="sm" onClick={() => { setShowCreate(true); setCreateError("") }}>
          <Plus className="w-4 h-4" /> New Staff Member
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              <th className="text-left px-4 py-3">Name</th>
              <th className="text-left px-4 py-3">Email</th>
              <th className="text-left px-4 py-3">Phone</th>
              <th className="text-left px-4 py-3">Role</th>
              <th className="text-left px-4 py-3">Last Login</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-right px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#1A2E6B]/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-[#1A2E6B] text-xs font-bold">{user.name.charAt(0)}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-gray-900">{user.name}</span>
                        {user.id === currentUserId && (
                          <span className="text-xs text-[#3DB8E8] bg-[#3DB8E8]/10 px-1.5 py-0.5 rounded">You</span>
                        )}
                        {user.isExtra && (
                          <span className="text-xs text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                            Guest
                          </span>
                        )}
                      </div>
                      {user.isExtra && user.org && (
                        <p className="text-[10px] text-gray-400">Primary: {user.org.name}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{user.email}</td>
                <td className="px-4 py-3 text-gray-500">{user.phone || <span className="text-gray-300">—</span>}</td>
                <td className="px-4 py-3">
                  <Badge variant={ROLE_COLORS[user.role.name] as any}>
                    {user.role.name.replace("_", " ")}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">
                  {user.lastLoginAt
                    ? new Date(user.lastLoginAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                    : "Never"}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={user.isActive ? "active" : "inactive"}>{user.isActive ? "Active" : "Inactive"}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    {user.isExtra ? (
                      // Guest users: only unassign from this org
                      isSuperAdmin && (
                        <button
                          onClick={() => handleUnassign(user)}
                          disabled={acting === user.id}
                          className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100 disabled:opacity-50"
                          title="Remove from this org"
                        >
                          <Link2Off className="w-3.5 h-3.5" />
                        </button>
                      )
                    ) : (
                      // Primary users: full control
                      user.id !== currentUserId && (
                        <>
                          <button
                            onClick={() => { setEditUser(user); setEditName(user.name); setEditPhone(user.phone ?? ""); setEditRoleId(user.role.id); setEditActive(user.isActive); setEditError("") }}
                            className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100" title="Edit">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => { setResetUser(user); setNewPwd(""); setResetError("") }}
                            className="p-1.5 text-gray-400 hover:text-[#C8922A] rounded hover:bg-gray-100" title="Reset Password">
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => toggleActive(user)}
                            disabled={acting === user.id}
                            className={`p-1.5 rounded hover:bg-gray-100 transition ${user.isActive ? "text-green-500 hover:text-red-500" : "text-gray-300 hover:text-green-500"}`}
                            title={user.isActive ? "Deactivate" : "Activate"}>
                            {user.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                          </button>
                        </>
                      )
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div className="py-12 text-center text-gray-400 text-sm">No staff members yet.</div>
        )}
      </div>

      {/* Create modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Staff Member">
        <div className="space-y-4">
          <Input label="Full Name" value={newName} onChange={e => setNewName(e.target.value)} required />
          <Input label="Email" type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} required />
          <Input label="Phone" value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="e.g. 01712345678" helpText="Used for exam reminder SMS (teachers)" />
          <Input label="Password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required helpText="Minimum 6 characters" />
          <Select label="Role" value={newRoleId} onChange={e => setNewRoleId(Number(e.target.value))}
            options={roles.map(r => ({ value: r.id, label: r.name.replace("_", " ") }))} />
          {createError && <p className="text-sm text-red-600">{createError}</p>}
          <div className="flex gap-2">
            <Button onClick={createUser} loading={creating}>Create</Button>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Edit Staff Member">
        <div className="space-y-4">
          <Input label="Full Name" value={editName} onChange={e => setEditName(e.target.value)} required />
          <Input label="Phone" value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="e.g. 01712345678" helpText="Used for exam reminder SMS (teachers)" />
          <Select label="Role" value={editRoleId} onChange={e => setEditRoleId(Number(e.target.value))}
            options={roles.map(r => ({ value: r.id, label: r.name.replace("_", " ") }))} />
          <div className="flex items-center gap-2">
            <input type="checkbox" id="editActive" checked={editActive} onChange={e => setEditActive(e.target.checked)} className="w-4 h-4 rounded text-[#1A2E6B]" />
            <label htmlFor="editActive" className="text-sm text-gray-700">Active</label>
          </div>
          {editError && <p className="text-sm text-red-600">{editError}</p>}
          <div className="flex gap-2">
            <Button onClick={saveEdit} loading={editing}>Save Changes</Button>
            <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Reset password modal */}
      <Modal open={!!resetUser} onClose={() => setResetUser(null)} title={`Reset Password — ${resetUser?.name}`}>
        <div className="space-y-4">
          <Input label="New Password" type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)} required helpText="Minimum 6 characters" />
          {resetError && <p className="text-sm text-red-600">{resetError}</p>}
          <div className="flex gap-2">
            <Button onClick={resetPassword} loading={resetting}>Reset Password</Button>
            <Button variant="outline" onClick={() => setResetUser(null)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Assign existing user modal */}
      <Modal open={showAssign} onClose={() => setShowAssign(false)} title="Assign Existing User to This Org">
        <div className="space-y-4">
          <Input
            label="Search"
            placeholder="Name or email…"
            value={assignSearch}
            onChange={e => setAssignSearch(e.target.value)}
          />
          {assignError && <p className="text-sm text-red-600">{assignError}</p>}
          <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 border border-gray-200 rounded-lg">
            {assignLoading && (
              <p className="text-sm text-gray-400 text-center py-6">Loading…</p>
            )}
            {!assignLoading && filteredAvailable.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No users available to assign.</p>
            )}
            {!assignLoading && filteredAvailable.map(u => (
              <div key={u.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{u.name}</p>
                  <p className="text-xs text-gray-400">{u.email} · {u.role.name.replace("_", " ")}</p>
                  {u.org && <p className="text-[10px] text-gray-400">Primary: {u.org.name}</p>}
                </div>
                <button
                  onClick={() => handleAssign(u.id)}
                  disabled={assigning === u.id}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg bg-[#1A2E6B] text-white hover:bg-[#1A2E6B]/90 disabled:opacity-50 transition-colors"
                >
                  {assigning === u.id ? "Adding…" : "Assign"}
                </button>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400">
            Guest users can switch between orgs after logging out and back in.
          </p>
          <Button variant="outline" onClick={() => setShowAssign(false)} className="w-full">Done</Button>
        </div>
      </Modal>
    </div>
  )
}
