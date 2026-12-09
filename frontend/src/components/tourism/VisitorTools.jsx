import { useState } from "react";
import Container from "../layout/Container";
import Card from "../ui/Card";
import { WEATHER_DATA } from "../../data/bagmatiData";

const rates = {
  USD: 133.5,
  EUR: 145.2,
  GBP: 172.8,
  INR: 1.6,
  AUD: 88.4,
};

export default function VisitorTools() {
  const [weatherLoc, setWeatherLoc] = useState("kathmandu");
  const [amount, setAmount] = useState("100");
  const [currency, setCurrency] = useState("USD");

  const weather = WEATHER_DATA[weatherLoc] || WEATHER_DATA.kathmandu;
  const nprResult = ((parseFloat(amount) || 0) * (rates[currency] || 133.5)).toLocaleString(
    "en-IN",
    { maximumFractionDigits: 2 }
  );

  return (
    <section id="tools" className="scroll-mt-16 py-14 sm:py-16">
      <Container>
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
            Smart Utilities
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Essential Visitor Tools
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {/* Weather */}
          <Card>
            <h3 className="text-lg font-bold text-slate-900">
              Bagmati Weather Forecast
            </h3>
            <select
              value={weatherLoc}
              onChange={(e) => setWeatherLoc(e.target.value)}
              className="mt-3 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="kathmandu">Kathmandu Valley</option>
              <option value="rasuwa">Rasuwa / Langtang</option>
              <option value="chitwan">Chitwan National Park</option>
              <option value="bhaktapur">Bhaktapur Old City</option>
              <option value="dolakha">Dolakha / Kalinchowk</option>
            </select>
            <div className="mt-4 rounded-xl bg-slate-50 p-5 text-center">
              <p className="text-3xl font-extrabold text-slate-900">
                {weather.temp}°C
              </p>
              <p className="mt-1 text-sm font-semibold text-brand-600">
                {weather.condition}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Humidity: {weather.humidity}
              </p>
            </div>
          </Card>

          {/* Currency Converter */}
          <Card>
            <h3 className="text-lg font-bold text-slate-900">
              NPR Currency Converter
            </h3>
            <div className="mt-3 space-y-3">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="USD">USD ($ - US Dollar)</option>
                <option value="EUR">EUR (€ - Euro)</option>
                <option value="GBP">GBP (£ - British Pound)</option>
                <option value="INR">INR (₹ - Indian Rupee)</option>
                <option value="AUD">AUD ($ - Australian Dollar)</option>
              </select>
              <div className="rounded-xl bg-slate-50 p-4 text-center">
                <p className="text-xs text-slate-500">Equivalent NPR</p>
                <p className="mt-1 text-2xl font-extrabold text-brand-600">
                  NPR {nprResult}
                </p>
              </div>
            </div>
          </Card>

          {/* Permits & Hotlines */}
          <Card>
            <h3 className="text-lg font-bold text-slate-900">
              Permits &amp; Emergency Info
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <strong>TIMS Card:</strong> Required for Langtang &amp;
                Gosaikunda treks ($20).
              </li>
              <li>
                <strong>National Parks:</strong> NPR 3,000 (Langtang) / NPR
                2,000 (Chitwan).
              </li>
              <li>
                <strong>Tourist Police Hotline:</strong> +977-1-4247041 / 1144
              </li>
              <li>
                <strong>Emergency:</strong> 100 (Police) / 102 (Ambulance)
              </li>
            </ul>
          </Card>
        </div>
      </Container>
    </section>
  );
}
