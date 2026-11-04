import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText } from "lucide-react";

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const years = Array.from({ length: 5 }, (_, i) => (new Date().getFullYear() - i).toString());

const DashboardInvoices = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [refFilter, setRefFilter] = useState("");
  const [startMonth, setStartMonth] = useState("");
  const [startYear, setStartYear] = useState("");
  const [endMonth, setEndMonth] = useState("");
  const [endYear, setEndYear] = useState("");
  const [applied, setApplied] = useState({ ref: "", from: null as Date | null, to: null as Date | null });

  const applyFilters = () => {
    const from = startYear ? new Date(Number(startYear), startMonth ? Number(startMonth) - 1 : 0, 1) : null;
    // End of the chosen month (or end of the year if no month picked)
    const to = endYear ? new Date(Number(endYear), endMonth ? Number(endMonth) : 12, 1) : null;
    setApplied({ ref: refFilter.trim().toLowerCase(), from, to });
  };

  const matches = (inv: any) => {
    const created = inv.created_at ? new Date(inv.created_at) : null;
    if (applied.ref && !(inv.reference_number || "").toLowerCase().includes(applied.ref)) return false;
    if (applied.from && created && created < applied.from) return false;
    if (applied.to && created && created >= applied.to) return false;
    return true;
  };
  const unpaid = invoices.filter((i) => i.status === "unpaid" && matches(i));
  const paid = invoices.filter((i) => i.status === "paid" && matches(i));

  useEffect(() => {
    if (!user) return;
    supabase.from("invoices").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => setInvoices(data || []));
  }, [user]);

  return (
    <DashboardLayout>
      <h1 className="font-display text-2xl font-bold mb-6">My Invoices</h1>

      <Tabs defaultValue="invoices">
        <TabsList>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="receipts">Receipts</TabsTrigger>
        </TabsList>

        <div className="flex flex-wrap gap-3 my-4">
          <Select value={startMonth} onValueChange={setStartMonth}><SelectTrigger className="w-32"><SelectValue placeholder="Start month" /></SelectTrigger>
            <SelectContent>{months.map((m, i) => <SelectItem key={m} value={(i+1).toString()}>{m}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={startYear} onValueChange={setStartYear}><SelectTrigger className="w-28"><SelectValue placeholder="Start year" /></SelectTrigger>
            <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={endMonth} onValueChange={setEndMonth}><SelectTrigger className="w-32"><SelectValue placeholder="End month" /></SelectTrigger>
            <SelectContent>{months.map((m, i) => <SelectItem key={m} value={(i+1).toString()}>{m}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={endYear} onValueChange={setEndYear}><SelectTrigger className="w-28"><SelectValue placeholder="End year" /></SelectTrigger>
            <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
          </Select>
          <Input placeholder="Reference #" value={refFilter} onChange={(e) => setRefFilter(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") applyFilters(); }} className="w-40" />
          <Button size="sm" onClick={applyFilters}>Search</Button>
        </div>

        <TabsContent value="invoices">
          {unpaid.length === 0 ? (
            <Card><CardContent className="text-center py-12">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No invoices found.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-3">
              {unpaid.map(inv => (
                <Card key={inv.id}><CardContent className="p-4">
                  <div className="flex justify-between"><p className="font-medium">R{inv.amount}</p><p className="text-sm text-muted-foreground">{inv.reference_number}</p></div>
                  <p className="text-sm text-muted-foreground">{inv.description}</p>
                </CardContent></Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="receipts">
          {paid.length === 0 ? (
            <Card><CardContent className="text-center py-12">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No receipts found.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-3">
              {paid.map(inv => (
                <Card key={inv.id}><CardContent className="p-4">
                  <div className="flex justify-between"><p className="font-medium">R{inv.amount}</p><p className="text-sm text-muted-foreground">{inv.reference_number}</p></div>
                  <p className="text-sm text-muted-foreground">{inv.description}</p>
                </CardContent></Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
};

export default DashboardInvoices;
