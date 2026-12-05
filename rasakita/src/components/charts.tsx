"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";

type Row = { label: string; value: number };
export function Bars({ data, color, money }: { data: Row[]; color: string; money?: boolean }) {
  return <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid vertical={false} stroke="#eee" /><XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
    <YAxis fontSize={12} width={48} allowDecimals={false} tickLine={false} axisLine={false} tickFormatter={(v: number) => money ? (v >= 1e6 ? `${v / 1e6}jt` : `${v / 1e3}rb`) : String(v)} />
    <Tooltip formatter={(v) => [money ? "Rp" + Number(v).toLocaleString("id-ID") : String(v), money ? "Pendapatan" : "Pesanan"]} /><Bar dataKey="value" fill={color} radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>;
}
export function Donut({ data }: { data: (Row & { color: string })[] }) {
  return <><div className="h-52"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="label" innerRadius={55} outerRadius={85} paddingAngle={3}>{data.map((d) => <Cell key={d.label} fill={d.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
    <ul className="space-y-1 text-sm">{data.map((d) => <li key={d.label} className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: d.color }} />{d.label}<b className="ml-auto">{d.value}</b></li>)}</ul></>;
}
