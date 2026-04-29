'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { WaterQualityChart } from './WaterQualityChart';
import { Measurement, WaterBody } from '@/types';

type MeasurementForm = {
  date: string;
  waterLevel: string;
  temperature: string;
  pH: string;
  oxygen: string;
  transparency: string;
  turbidity: string;
  notes: string;
};

const emptyForm: MeasurementForm = {
  date: '',
  waterLevel: '',
  temperature: '',
  pH: '',
  oxygen: '',
  transparency: '',
  turbidity: '',
  notes: '',
};

function toNumber(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const n = Number(value);
  return Number.isNaN(n) ? undefined : n;
}

function buildMeasurementPayload(form: MeasurementForm) {
  return {
    date: form.date
      ? new Date(`${form.date}T00:00:00.000Z`).toISOString()
      : undefined,
    waterLevel: toNumber(form.waterLevel),
    temperature: toNumber(form.temperature),
    pH: toNumber(form.pH),
    oxygen: toNumber(form.oxygen),
    transparency: toNumber(form.transparency),
    turbidity: toNumber(form.turbidity),
    notes: form.notes.trim() || undefined,
  };
}

function measurementToForm(m: Measurement): MeasurementForm {
  return {
    date: m.date ? String(m.date).slice(0, 10) : '',
    waterLevel: m.waterLevel != null ? String(m.waterLevel) : '',
    temperature: m.temperature != null ? String(m.temperature) : '',
    pH: m.pH != null ? String(m.pH) : '',
    oxygen: m.oxygen != null ? String(m.oxygen) : '',
    transparency: m.transparency != null ? String(m.transparency) : '',
    turbidity: m.turbidity != null ? String(m.turbidity) : '',
    notes: m.notes || '',
  };
}

export function WaterBodyDetails({ id }: { id: string }) {
  const [waterBody, setWaterBody] = useState<WaterBody | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [form, setForm] = useState<MeasurementForm>(emptyForm);
  const [editingMeasurementId, setEditingMeasurementId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    try {
      setLoading(true);
      setError('');

      const [bodyData, measurementsData] = await Promise.all([
        api.getWaterBodyById(id),
        api.getWaterBodyMeasurements(id),
      ]);

      setWaterBody(bodyData);
      setMeasurements(measurementsData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load water body');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [id]);

  function startEditMeasurement(m: Measurement) {
    setEditingMeasurementId(m.id);
    setForm(measurementToForm(m));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingMeasurementId(null);
  }

  async function handleSubmit() {
    try {
      setSaving(true);

      const payload = buildMeasurementPayload(form);

      if (editingMeasurementId) {
        await api.updateWaterBodyMeasurement(id, editingMeasurementId, payload);
      } else {
        await api.createWaterBodyMeasurement(id, payload);
      }

      resetForm();
      await load();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to save measurement');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteMeasurement(measurementId: string) {
    if (!confirm('Удалить замер?')) return;

    try {
      await api.deleteWaterBodyMeasurement(id, measurementId);

      if (editingMeasurementId === measurementId) {
        resetForm();
      }

      await load();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete measurement');
    }
  }

  if (loading) {
    return <div className="card">Loading...</div>;
  }

  if (error) {
    return <div className="card">{error}</div>;
  }

  if (!waterBody) {
    return <div className="card">Water body not found</div>;
  }

  return (
    <div className="stack">
      <div className="card stack">
        <h3>{waterBody.name}</h3>

        <div className="form-grid">
          <div><strong>Type:</strong> {waterBody.type || '—'}</div>
          <div><strong>Region:</strong> {waterBody.region || '—'}</div>
          <div><strong>Description:</strong> {waterBody.description || '—'}</div>
          <div><strong>Latitude:</strong> {waterBody.latitude ?? '—'}</div>
          <div><strong>Longitude:</strong> {waterBody.longitude ?? '—'}</div>
        </div>
      </div>

      <div className="card stack">
        <h3>Passport</h3>

        <div className="form-grid">
          <div><strong>Surface area:</strong> {waterBody.passport?.surfaceArea ?? '—'}</div>
          <div><strong>Max depth:</strong> {waterBody.passport?.maxDepth ?? '—'}</div>
          <div><strong>Average depth:</strong> {waterBody.passport?.avgDepth ?? '—'}</div>
          <div><strong>Volume:</strong> {waterBody.passport?.volume ?? '—'}</div>
          <div><strong>Catchment area:</strong> {waterBody.passport?.catchmentArea ?? '—'}</div>
          <div><strong>Salinity:</strong> {waterBody.passport?.salinity ?? '—'}</div>
          <div><strong>Altitude:</strong> {waterBody.passport?.altitude ?? '—'}</div>
          <div><strong>Inflow:</strong> {waterBody.passport?.inflow || '—'}</div>
          <div><strong>Outflow:</strong> {waterBody.passport?.outflow || '—'}</div>
        </div>
      </div>

      <div className="card stack">
        <h3>{editingMeasurementId ? 'Edit measurement' : 'Add measurement'}</h3>

        <div className="form-grid">
          <label className="field"><span>Date</span><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          <label className="field"><span>Water level</span><input value={form.waterLevel} onChange={(e) => setForm({ ...form, waterLevel: e.target.value })} /></label>
          <label className="field"><span>Temperature</span><input value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })} /></label>
          <label className="field"><span>pH</span><input value={form.pH} onChange={(e) => setForm({ ...form, pH: e.target.value })} /></label>
          <label className="field"><span>Oxygen</span><input value={form.oxygen} onChange={(e) => setForm({ ...form, oxygen: e.target.value })} /></label>
          <label className="field"><span>Transparency</span><input value={form.transparency} onChange={(e) => setForm({ ...form, transparency: e.target.value })} /></label>
          <label className="field"><span>Turbidity</span><input value={form.turbidity} onChange={(e) => setForm({ ...form, turbidity: e.target.value })} /></label>
          <label className="field"><span>Notes</span><input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        </div>

        <div className="actions">
          <button className="btn" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : editingMeasurementId ? 'Save measurement' : 'Add measurement'}
          </button>
          <button className="btn secondary" onClick={resetForm} disabled={saving}>
            Reset
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Measurements</h3>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Water level</th>
                <th>Temperature</th>
                <th>pH</th>
                <th>Oxygen</th>
                <th>Transparency</th>
                <th>Turbidity</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {measurements.map((m) => (
                <tr key={m.id}>
                  <td>{m.date ? String(m.date).slice(0, 10) : '—'}</td>
                  <td>{m.waterLevel ?? '—'}</td>
                  <td>{m.temperature ?? '—'}</td>
                  <td>{m.pH ?? '—'}</td>
                  <td>{m.oxygen ?? '—'}</td>
                  <td>{m.transparency ?? '—'}</td>
                  <td>{m.turbidity ?? '—'}</td>
                  <td>{m.notes || '—'}</td>
                  <td>
                    <div className="actions">
                      <button className="btn secondary" onClick={() => startEditMeasurement(m)}>
                        Edit
                      </button>
                      <button className="btn danger" onClick={() => void handleDeleteMeasurement(m.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {measurements.length === 0 ? (
                <tr>
                  <td colSpan={9}>No measurements</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {measurements.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <WaterQualityChart measurements={measurements} />
          </div>
        )}
      </div>
    </div>
  );
}