import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useApp } from '../context/AppContext';

const COLORS = ['#0052FF', '#098551', '#F5A623', '#CF202F', '#7B61FF', '#00A3A3', '#F97316', '#64748b', '#0EA5E9', '#EC4899', '#84CC16', '#14B8A6', '#6366F1', '#A855F7'];

export function PortfolioChart() {
  const { assets, livePrices } = useApp();
  const data = Object.entries(assets)
    .filter(([, amount]) => amount > 0)
    .map(([asset, amount]) => ({
      name: asset,
      value: amount * (livePrices[asset] || 0),
    }));

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-line px-6 text-center text-sm text-muted">
        Your allocation will appear here once you hold assets.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={80}
            innerRadius={48}
            paddingAngle={3}
            stroke="none"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => `$${Number(value).toFixed(2)}`}
            contentStyle={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              fontSize: 12,
              color: 'var(--ink)',
            }}
          />
          <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
