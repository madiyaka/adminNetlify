'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { WaterBody, WaterBodyPassport } from '@/types';
import Link from 'next/link';

type WaterBodyForm = {
  name: string;
  type: string;
  region: string;
  description: string;
  latitude: string;
  longitude: string;
  passport: {
    surfaceArea: string;
    maxDepth: string;
    avgDepth: string;
  };
};

const emptyForm: WaterBodyForm = {
  name: '',
  type: '',
  region: '',
  description: '',
  latitude: '',
  longitude: '',
  passport: {
    surfaceArea: '',
    maxDepth: '',
    avgDepth: '',
  },
};

function toNumber(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const num = Number(value);
  return Number.isNaN(num) ? undefined : num;
}

function buildPassport(form: WaterBodyForm): WaterBodyPassport | undefined {
  const passport: WaterBodyPassport = {
    surfaceArea: toNumber(form.passport.surfaceArea),
    maxDepth: toNumber(form.passport.maxDepth),
    avgDepth: toNumber(form.passport.avgDepth),
  };

  const hasAnyValue = Object.values(passport).some(
    (value) => value !== undefined && value !== null && value !== '',
  );

  return hasAnyValue ? passport : undefined;
}

export function WaterBodyManager() {
  const [items, setItems] = useState<WaterBody[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState<WaterBodyForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      setError('');
      const data = await api.getWaterBodies();
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load water bodies');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit() {
    try {
      if (!form.name.trim()) {
        alert('Введите название водоёма');
        return;
      }
      if (!form.type.trim()) {
        alert('Введите тип водоёма');
        return;
      }
      if (!form.region.trim()) {
        alert('Введите регион');
        return;
      }

      const payload = {
        name: form.name,
        type: form.type.trim(),
        region: form.region.trim(),
        description: form.description.trim() || undefined,
        latitude: toNumber(form.latitude),
        longitude: toNumber(form.longitude),
        passport: buildPassport(form),
      };

      if (editingId) {
        await api.updateWaterBody(editingId, payload);
      } else {
        await api.createWaterBody(payload);
      }

      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Water body save failed');
    }
  }

  async function remove(id: string) {
    if (!confirm('Удалить водоём?')) return;

    try {
      await api.deleteWaterBody(id);
      await load();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed');
    }
  }

  function startEdit(item: WaterBody) {
    setEditingId(item.id);
    setForm({
      name: item.name || '',
      type: item.type || '',
      region: item.region || '',
      description: item.description || '',
      latitude: item.latitude != null ? String(item.latitude) : '',
      longitude: item.longitude != null ? String(item.longitude) : '',
      passport: {
        surfaceArea: item.passport?.surfaceArea != null ? String(item.passport.surfaceArea) : '',
        maxDepth: item.passport?.maxDepth != null ? String(item.passport.maxDepth) : '',
        avgDepth: item.passport?.avgDepth != null ? String(item.passport.avgDepth) : '',
      },
    });
  }

  return (
    <div className="stack">
      {/* FORM */}
      <div className="card stack">
        <h3>{editingId ? 'Edit water body' : 'Create water body'}</h3>

        <div className="form-grid">
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
          <input placeholder="Region" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input placeholder="Latitude" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
          <input placeholder="Longitude" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
          <input placeholder="Surface area" value={form.passport.surfaceArea} onChange={(e) => setForm({ ...form, passport: { ...form.passport, surfaceArea: e.target.value } })} />
        </div>

        <button className="btn" onClick={submit}>
          {editingId ? 'Save' : 'Create'}
        </button>
      </div>

      {/* TABLE */}
      <div className="card">
        <h3>Water bodies</h3>

        {loading && <p>Loading...</p>}
        {error && <p>{error}</p>}

        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Region</th>
              <th>Description</th>
              <th>Lat</th>
              <th>Lng</th>
              <th>Measurements</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.type || '—'}</td>
                <td>{item.region || '—'}</td>
                <td>{item.description || '—'}</td>
                <td>{item.latitude ?? '—'}</td>
                <td>{item.longitude ?? '—'}</td>
                <td>{item.measurements?.length ?? 0}</td>

                <td>
                  <div className="actions">
                    <Link className="btn secondary" href={`/water-bodies/${item.id}`}>
                      Details
                    </Link>

                    <button className="btn secondary" onClick={() => startEdit(item)}>
                      Edit
                    </button>

                    <button className="btn danger" onClick={() => remove(item.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}