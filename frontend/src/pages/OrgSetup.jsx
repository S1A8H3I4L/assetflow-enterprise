import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import api from '../api/axios';

const TABS = ['Departments', 'Categories', 'Employees'];

export default function OrgSetup() {
  const [tab, setTab] = useState('Departments');

  return (
    <Layout title="Organization Setup" subtitle="Master data everything else depends on. Admin only.">
      <div className="flex gap-2 mb-6 flex-wrap">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`brut-btn ${tab === t ? 'bg-violet text-white' : 'bg-white text-ink'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Departments' && <DepartmentsTab />}
      {tab === 'Categories' && <CategoriesTab />}
      {tab === 'Employees' && <EmployeesTab />}
    </Layout>
  );
}

function DepartmentsTab() {
  const [departments, setDepartments] = useState([]);
  const [open, setOpen] = useState(false);
const [editOpen, setEditOpen] = useState(false);
const [selectedDept, setSelectedDept] = useState(null);
  const [form, setForm] = useState({ name: '', headId: '', parentId: '', status: 'ACTIVE' });
  const [employees, setEmployees] = useState([]);

  function load() {
    api.get('/departments').then(({ data }) => setDepartments(data));
    api.get('/employees').then(({ data }) => setEmployees(data));
  }

  useEffect(load, []);

  async function submit(e) {
    e.preventDefault();
    await api.post('/departments', { ...form, headId: form.headId || null, parentId: form.parentId || null });
    setOpen(false);
    setForm({ name: '', headId: '', parentId: '', status: 'ACTIVE' });
    load();
  }
async function deleteDepartment(id) {
  if (!window.confirm("Are you sure you want to delete this department?")) {
    return;
  }

  await api.delete(`/departments/${id}`);
  load();
}

async function updateDepartment(e) {
  e.preventDefault();

  await api.patch(
    `/departments/${selectedDept.id}`,
    {
      ...form,
      headId: form.headId || null,
      parentId: form.parentId || null
    }
  );

  setEditOpen(false);
  setSelectedDept(null);
  load();
}
  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => setOpen(true)} className="brut-btn-primary">+ Add Department</button>
      </div>

      {departments.length === 0 ? (
        <EmptyState title="No departments yet" subtitle="Add your first department to get started." />
      ) : (
        <div className="brut-card bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-3 border-ink text-left font-heading uppercase text-xs">
                <th className="p-3">Department</th>
                <th className="p-3">Head</th>
                <th className="p-3">Parent Dept</th>
                <th className="p-3">Employees</th>
                <th className="p-3">Status</th>
<th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-ink/10">
              {departments.map((d) => (
                <tr key={d.id}>
                  <td className="p-3 font-semibold">{d.name}</td>
                  <td className="p-3">{d.head?.name || '—'}</td>
                  <td className="p-3">{d.parent?.name || '—'}</td>
                  <td className="p-3">{d._count?.employees ?? 0}</td>
                  <td className="p-3"><Badge status={d.status} /></td>
<td className="p-3 flex gap-2">
  <button
  className="brut-btn"
  onClick={() => {
    setSelectedDept(d);

    setForm({
      name: d.name,
      headId: d.headId || '',
      parentId: d.parentId || '',
      status: d.status
    });

    setEditOpen(true);
  }}
>
  Edit
</button>

  <button
    className="brut-btn bg-coral text-white"
    onClick={() => deleteDepartment(d.id)}
  >
    Delete
  </button>
</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New Department">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="brut-input" />
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Department Head</label>
            <select value={form.headId} onChange={(e) => setForm({ ...form, headId: e.target.value })} className="brut-input">
              <option value="">— none —</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>
          <div>
  <label className="block text-xs font-heading font-bold uppercase mb-1.5">
    Parent Department
  </label>

  <select
    value={form.parentId}
    onChange={(e)=>
      setForm({...form, parentId:e.target.value})
    }
    className="brut-input"
  >

    <option value="">
      — top level —
    </option>

    {departments.map((d)=>(
      <option key={d.id} value={d.id}>
        {d.name}
      </option>
    ))}

  </select>
</div>
          <button type="submit" className="brut-btn-primary w-full">Save Department</button>
        </form>
      </Modal>

     

      {/* ADD EDIT MODAL HERE */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Department"
      >
        <form onSubmit={updateDepartment} className="space-y-4">

          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">
              Name
            </label>

            <input
              value={form.name}
              onChange={(e) =>
                setForm({...form, name:e.target.value})
              }
              className="brut-input"
            />
          </div>


          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">
              Department Head
            </label>

            <select
              value={form.headId}
              onChange={(e)=>
                setForm({...form, headId:e.target.value})
              }
              className="brut-input"
            >

              <option value="">
                — none —
              </option>

              {employees.map((e)=>(
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}

            </select>
          </div>


          <button className="brut-btn-primary w-full">
            Update Department
          </button>

        </form>
      </Modal>
    </div>
  );
}

function CategoriesTab() {
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', warrantyPeriodMonths: '' });

  function load() {
    api.get('/categories').then(({ data }) => setCategories(data));
  }
  useEffect(load, []);

  async function submit(e) {
    e.preventDefault();
    await api.post('/categories', form);
    setOpen(false);
    setForm({ name: '', description: '', warrantyPeriodMonths: '' });
    load();
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => setOpen(true)} className="brut-btn-primary">+ Add Category</button>
      </div>

      {categories.length === 0 ? (
        <EmptyState title="No categories yet" subtitle="Add categories like Electronics, Furniture, Vehicles." />
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div key={c.id} className="brut-card bg-white p-4">
              <div className="font-heading font-bold uppercase">{c.name}</div>
              <div className="text-xs text-ink/50 mt-1">{c._count?.assets ?? 0} assets</div>
              {c.warrantyPeriodMonths && (
                <div className="text-xs text-ink/60 mt-2">Warranty: {c.warrantyPeriodMonths} months</div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New Category">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="brut-input" />
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Description</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="brut-input" />
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Warranty period (months)</label>
            <input type="number" value={form.warrantyPeriodMonths} onChange={(e) => setForm({ ...form, warrantyPeriodMonths: e.target.value })} className="brut-input" />
          </div>
          <button type="submit" className="brut-btn-primary w-full">Save Category</button>
        </form>
      </Modal>
    </div>
  );
}

function EmployeesTab() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);

  function load() {
    api.get('/employees').then(({ data }) => setEmployees(data));
    api.get('/departments').then(({ data }) => setDepartments(data));
  }
  useEffect(load, []);

  async function changeRole(id, role) {
    await api.patch(`/employees/${id}/role`, { role });
    load();
  }

  async function changeDept(id, departmentId) {
    await api.patch(`/employees/${id}`, { departmentId });
    load();
  }

  return (
    <div className="brut-card bg-white overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b-3 border-ink text-left font-heading uppercase text-xs">
            <th className="p-3">Name</th>
            <th className="p-3">Email</th>
            <th className="p-3">Department</th>
            <th className="p-3">Role</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y-2 divide-ink/10">
          {employees.map((e) => (
            <tr key={e.id}>
              <td className="p-3 font-semibold">{e.name}</td>
              <td className="p-3 text-ink/60">{e.email}</td>
              <td className="p-3">
                <select value={e.departmentId || ''} onChange={(ev) => changeDept(e.id, ev.target.value)} className="brut-input !py-1 !text-xs">
                  <option value="">— none —</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </td>
              <td className="p-3">
                <select value={e.role} onChange={(ev) => changeRole(e.id, ev.target.value)} className="brut-input !py-1 !text-xs">
                  <option value="EMPLOYEE">Employee</option>
                  <option value="DEPARTMENT_HEAD">Department Head</option>
                  <option value="ASSET_MANAGER">Asset Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </td>
              <td className="p-3"><Badge status={e.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
