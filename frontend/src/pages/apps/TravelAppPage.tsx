import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plane } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../../api/client';
import { useApp } from '../../context/AppContext';

interface TravelRecord {
  id: number;
  recordType: string;
  title: string;
  status: string;
  data: Record<string, any>;
}

const SEAT_ROWS = ['1', '2', '3', '4'];
const SEAT_COLS = ['A', 'B', 'C', 'D'];

export const TravelAppPage: React.FC = () => {
  const { targetEnv, showToast } = useApp();
  const [records, setRecords] = useState<TravelRecord[]>([]);
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [travelDate, setTravelDate] = useState('2026-12-22');
  const [selectedRoute, setSelectedRoute] = useState<TravelRecord | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerName, setPassengerName] = useState('Aarav Sharma');
  const [passengerPhone, setPassengerPhone] = useState('+91 98450 11223');

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<{ records: TravelRecord[] }>('/playground/apps/travel');
      setRecords(res.records || []);
      const firstRoute = (res.records || []).find((r) => r.recordType === 'route');
      if (firstRoute) setSelectedRoute((prev) => prev || firstRoute);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load travel routes.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, targetEnv]);

  const routes = records
    .filter((r) => r.recordType === 'route')
    .filter((r) => {
      const mFrom = !fromCity.trim() || String(r.data.from || '').toLowerCase().includes(fromCity.toLowerCase());
      const mTo = !toCity.trim() || String(r.data.to || '').toLowerCase().includes(toCity.toLowerCase());
      return mFrom && mTo;
    });
  const bookings = records.filter((r) => r.recordType === 'booking');

  const toggleSeat = (seat: string, bookedSeats: string[]) => {
    if (bookedSeats.includes(seat)) return;
    setSelectedSeats((prev) => (prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat]));
  };

  const confirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoute || selectedSeats.length === 0 || !passengerName.trim()) {
      showToast('Select a route, at least 1 seat, and enter passenger name.', 'error');
      return;
    }
    const totalFare = Number(selectedRoute.data.fareINR || 0) * selectedSeats.length;
    try {
      await apiRequest('/playground/apps/travel', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'booking',
          title: `${selectedRoute.data.flightNo} (${selectedRoute.data.from} -> ${selectedRoute.data.to})`,
          status: 'Confirmed',
          data: {
            pnr: `PNR-${targetEnv}-${Math.floor(1000 + Math.random() * 8999)}`,
            passengerName: passengerName.trim(),
            phone: passengerPhone,
            date: travelDate,
            seats: selectedSeats,
            totalINR: totalFare,
          },
        }),
      });
      setSelectedSeats([]);
      showToast(`Booking confirmed for ${formatINR(totalFare)}!`, 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Booking failed.', 'error');
    }
  };

  const cancelBooking = async (id: number) => {
    try {
      await apiRequest(`/playground/apps/travel/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      showToast('Booking cancelled.', 'info');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Cancel failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-800">
            Interactive Seat Map • {targetEnv} Fares
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Travel Booking Application</h1>
        </div>
        <Link to="/apps" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">
          All Apps
        </Link>
      </div>

      {/* Route Search */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">
        <input
          type="text"
          placeholder="From city (e.g. Bengaluru)"
          value={fromCity}
          onChange={(e) => setFromCity(e.target.value)}
          data-testid="travel-from"
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="text"
          placeholder="To city (e.g. Mumbai)"
          value={toCity}
          onChange={(e) => setToCity(e.target.value)}
          data-testid="travel-to"
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="date"
          value={travelDate}
          onChange={(e) => setTravelDate(e.target.value)}
          data-testid="travel-date"
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Route Cards */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">Available Flights & Express Routes</h2>
          {routes.map((route) => {
            const active = selectedRoute?.id === route.id;
            return (
              <div
                key={route.id}
                data-testid={`travel-route-${route.id}`}
                className={`rounded-2xl border p-4 transition ${
                  active ? 'border-brand-500 bg-brand-50/40' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Plane className="h-4 w-4 text-sky-600" />
                    <span className="text-sm font-bold text-slate-900">{route.title}</span>
                  </div>
                  <span className="text-base font-extrabold text-slate-900">
                    {formatINR(route.data.fareINR)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {route.data.carrier} • {route.data.departure} → {route.data.arrival}
                </p>
                <button
                  type="button"
                  data-testid={`travel-select-route-${route.id}`}
                  onClick={() => {
                    setSelectedRoute(route);
                    setSelectedSeats([]);
                  }}
                  className="mt-3 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {active ? 'Selected for Seat Map' : 'Choose Route'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Seat Map & Booking Form */}
        {selectedRoute && (
          <form onSubmit={confirmBooking} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Select Seats ({selectedRoute.data.flightNo})
            </h2>
            <div className="grid grid-cols-4 gap-2" data-testid="travel-seat-map">
              {SEAT_ROWS.flatMap((row) =>
                SEAT_COLS.map((col) => {
                  const seat = `${row}${col}`;
                  const isBooked = (selectedRoute.data.bookedSeats || []).includes(seat);
                  const isSelected = selectedSeats.includes(seat);
                  return (
                    <button
                      key={seat}
                      type="button"
                      disabled={isBooked}
                      data-testid={`seat-${seat}`}
                      onClick={() => toggleSeat(seat, selectedRoute.data.bookedSeats || [])}
                      className={`rounded-lg py-2 text-xs font-bold transition ${
                        isBooked
                          ? 'cursor-not-allowed bg-slate-200 text-slate-400'
                          : isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-300 bg-white text-slate-800 hover:bg-sky-50'
                      }`}
                    >
                      {seat}
                    </button>
                  );
                })
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Primary Passenger Name"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                data-testid="travel-passenger-name"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="tel"
                placeholder="+91 Phone"
                value={passengerPhone}
                onChange={(e) => setPassengerPhone(e.target.value)}
                data-testid="travel-passenger-phone"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-xs">
              <span>
                Seats: <strong data-testid="travel-selected-seats">{selectedSeats.join(', ') || 'None'}</strong>
              </span>
              <span className="font-bold text-slate-900">
                Total: {formatINR(Number(selectedRoute.data.fareINR || 0) * selectedSeats.length)}
              </span>
            </div>
            <button
              type="submit"
              data-testid="travel-confirm-booking"
              className="w-full rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
            >
              Confirm Booking
            </button>
          </form>
        )}
      </div>

      {/* Booking History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Booking History ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">No bookings yet in {targetEnv}.</p>
        ) : (
          <ul data-testid="travel-booking-list" className="mt-3 divide-y divide-slate-200 text-xs">
            {bookings.map((b) => (
              <li key={b.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-bold text-slate-900">
                    {b.data.pnr} — {b.title}
                  </p>
                  <p className="text-slate-500">
                    Passenger: {b.data.passengerName} • Seats: {(b.data.seats || []).join(', ')} • Date: {b.data.date} •{' '}
                    <strong>{b.status}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">{formatINR(b.data.totalINR)}</span>
                  {b.status !== 'Cancelled' && (
                    <button
                      type="button"
                      data-testid={`travel-cancel-${b.id}`}
                      onClick={() => cancelBooking(b.id)}
                      className="rounded border border-rose-300 px-2.5 py-1 font-semibold text-rose-700"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

