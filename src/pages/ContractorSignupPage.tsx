import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Plus, CheckCircle, X } from "lucide-react";
import { friendlyError } from "@/lib/errors";
import { isValidSAPhone, isValidEmail, SA_PHONE_ERROR, EMAIL_ERROR } from "@/lib/validation";
import GooglePlacesAutocomplete from "@/components/GooglePlacesAutocomplete";
import logo from "@/assets/logo.png";

const TRADES = [
  "Builder", "Carpenter", "Electrician", "Handyman", "Painter",
  "Paver", "Plasterer", "Plumber", "Renovator", "Roofer", "Tiler", "Welder",
];

const COVERAGE_OPTIONS = [5, 10, 15, 20, 25, 30, 50];

const ContractorSignupPage = () => {
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [trades, setTrades] = useState<string[]>([""]);
  const [companyAddress, setCompanyAddress] = useState("");
  const [coverageRadius, setCoverageRadius] = useState("25");
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const { toast } = useToast();

  // Each step is a browser history entry, so the Back button goes to the previous step
  const routerLocation = useLocation();
  const firstRender = useRef(true);
  // Steps saved in history before a reload belong to an old visit whose answers are gone
  const visitId = useRef(Math.random().toString(36).slice(2));
  const signedUp = useRef(false);
  const goTo = (s: number, replace = false) => navigate(routerLocation.pathname, { state: { signupStep: s, visit: visitId.current }, replace });
  const goBack = () => navigate(-1);
  useEffect(() => {
    if (signedUp.current) return; // after signing up, Back never reopens the form
    const st = routerLocation.state as { signupStep?: number; visit?: string } | null;
    const s = st?.signupStep;
    const stale = !!s && st?.visit !== visitId.current;
    if (firstRender.current || stale) {
      firstRender.current = false;
      if (s) navigate(routerLocation.pathname, { replace: true, state: null }); // reloaded: start over
      setStep(1);
      return;
    }
    setStep(s || 1);
  }, [routerLocation.key]);

  const progress = (step / 3) * 100;

  const addTrade = () => {
    if (trades.length < TRADES.length && trades.every(Boolean)) setTrades([...trades, ""]);
  };
  const removeTrade = (index: number) => setTrades(trades.length > 1 ? trades.filter((_, i) => i !== index) : [""]);
  const updateTrade = (index: number, value: string) => {
    const updated = [...trades];
    updated[index] = value;
    setTrades(updated);
  };

  const validateStep1 = (): boolean => {
    let valid = true;
    const missing: Record<string, string> = {};
    if (!firstName.trim()) missing.firstName = "Please enter your first name.";
    if (!surname.trim()) missing.surname = "Please enter your surname.";
    if (!companyName.trim()) missing.companyName = "Please enter your company name.";
    if (password.length < 6) missing.password = "Your password must be at least 6 characters.";
    setFieldErrors(missing);
    if (Object.keys(missing).length) valid = false;
    if (!isValidSAPhone(mobile)) {
      setPhoneError(SA_PHONE_ERROR);
      valid = false;
    } else {
      setPhoneError("");
    }
    if (!isValidEmail(email)) {
      setEmailError(EMAIL_ERROR);
      valid = false;
    } else {
      setEmailError("");
    }
    return valid;
  };

  const handleNext = () => {
    if (validateStep1()) goTo(2);
  };

  const handleSubmit = async () => {
    setLoading(true);
    const validTrades = trades.filter(Boolean);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: `${firstName.trim()} ${surname.trim()}`,
          mobile,
          role: "contractor",
          company_name: companyName.trim(),
          trade_categories: JSON.stringify(validTrades),
          company_address: companyAddress,
          coverage_radius_km: coverageRadius,
        },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      toast({ title: "Couldn't create your account", description: friendlyError(error.message), variant: "destructive" });
      setLoading(false);
      return;
    }

    signedUp.current = true;
    setStep(4); // Back after signing up should not reopen the form
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <Link to="/" className="inline-block mx-auto mb-4">
            <img src={logo} alt="Handyman Direct" className="h-12" />
          </Link>
          {step < 4 && (
            <>
              <CardTitle className="font-display text-2xl">Join as a Contractor</CardTitle>
              <CardDescription>Step {step} of 3</CardDescription>
              <Progress value={progress} className="mt-3 h-2" />
            </>
          )}
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="cs-first">First Name</Label>
                  <Input id="cs-first" value={firstName} onChange={(e) => { setFirstName(e.target.value); setFieldErrors((f) => ({ ...f, firstName: "" })); }} placeholder="John" required />
                  {fieldErrors.firstName && <p className="text-xs text-destructive">{fieldErrors.firstName}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cs-surname">Surname</Label>
                  <Input id="cs-surname" value={surname} onChange={(e) => { setSurname(e.target.value); setFieldErrors((f) => ({ ...f, surname: "" })); }} placeholder="Doe" required />
                  {fieldErrors.surname && <p className="text-xs text-destructive">{fieldErrors.surname}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cs-mobile">Mobile Number</Label>
                <Input
                  id="cs-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => { setMobile(e.target.value); setPhoneError(""); }}
                  placeholder="081 234 5678"
                  required
                />
                {phoneError && <p className="text-xs text-destructive">{phoneError}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="cs-email">Email</Label>
                <Input
                  id="cs-email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setEmailError(""); }}
                  placeholder="you@example.com"
                  required
                />
                {emailError && <p className="text-xs text-destructive">{emailError}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="cs-password">Password</Label>
                <Input id="cs-password" type="password" value={password} onChange={(e) => { setPassword(e.target.value); setFieldErrors((f) => ({ ...f, password: "" })); }} placeholder="At least 6 characters" required minLength={6} />
                {fieldErrors.password && <p className="text-xs text-destructive">{fieldErrors.password}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="cs-company">Company Name</Label>
                <Input id="cs-company" value={companyName} onChange={(e) => { setCompanyName(e.target.value); setFieldErrors((f) => ({ ...f, companyName: "" })); }} placeholder="Your Company" required />
                {fieldErrors.companyName && <p className="text-xs text-destructive">{fieldErrors.companyName}</p>}
              </div>
              <Button className="w-full" onClick={handleNext}>
                Next →
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-display font-bold text-lg">Select Your Trades</h3>
              {trades.map((trade, i) => (
                <div key={i} className="flex gap-2">
                  <Select value={trade} onValueChange={(v) => updateTrade(i, v)}>
                    <SelectTrigger aria-label={`Trade ${i + 1}`}><SelectValue placeholder="Select a trade" /></SelectTrigger>
                    <SelectContent>
                      {TRADES.filter((t) => !trades.includes(t) || t === trade).map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {trades.length > 1 && (
                    <Button variant="ghost" size="icon" aria-label="Remove this trade" onClick={() => removeTrade(i)}>
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              {trades.length < TRADES.length && (
                <Button variant="outline" size="sm" onClick={addTrade} className="gap-1" disabled={!trades.every(Boolean)}>
                  <Plus className="w-4 h-4" /> Add another trade
                </Button>
              )}
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={goBack}>Back</Button>
                <Button className="flex-1" onClick={() => goTo(3)} disabled={!trades.some(Boolean)}>Next →</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-display font-bold text-lg">Your Coverage Area</h3>
              <div className="space-y-2">
                <Label>Company Address</Label>
                <GooglePlacesAutocomplete
                  value={companyAddress}
                  onPlaceSelect={(address) => setCompanyAddress(address)}
                  placeholder="Start typing your address..."
                />
                <p className="text-xs text-muted-foreground">Select your address from the dropdown — only verified South African addresses are accepted.</p>
              </div>
              <div className="space-y-2">
                <Label>Coverage Radius (km)</Label>
                <Select value={coverageRadius} onValueChange={setCoverageRadius}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COVERAGE_OPTIONS.map((km) => (
                      <SelectItem key={km} value={km.toString()}>{km} km</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={goBack}>Back</Button>
                <Button className="flex-1" onClick={handleSubmit} disabled={loading || !companyAddress}>
                  {loading ? "Submitting..." : "Complete Signup"}
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center space-y-6 py-4">
              <CheckCircle className="w-16 h-16 text-primary mx-auto" />
              <h2 className="font-display text-2xl font-bold">Thank you for signing up!</h2>
              <p className="text-muted-foreground">
                Your account has been created. An admin will review and verify your contractor profile before you can access jobs. You will be notified via email once approved.
              </p>
              <div className="flex gap-3">
                <Button className="flex-1" onClick={() => navigate("/")}>Back to Home</Button>
                <Button variant="outline" className="flex-1" onClick={() => navigate("/login")}>Sign in</Button>
              </div>
            </div>
          )}

          {step < 4 && (
            <div className="mt-6 text-center text-sm">
              <p className="text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorSignupPage;
