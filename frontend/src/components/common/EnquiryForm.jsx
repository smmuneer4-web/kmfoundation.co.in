import { useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { api, formatApiError } from "../../lib/api";

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };
const FIELDS = [
  ["name", "Name", "text"],
  ["email", "Email Address", "email"],
  ["phone", "Phone Number", "tel"],
  ["subject", "Subject", "text"],
];

export const EnquiryForm = ({ source, defaultSubject = "", testId = "enquiry-form", onDone }) => {
  const [form, setForm] = useState({ ...EMPTY, subject: defaultSubject });
  const [loading, setLoading] = useState(false);
  const { pathname } = useLocation();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/enquiries", { ...form, source, page: pathname });
      toast.success(data.message);
      setForm({ ...EMPTY, subject: defaultSubject });
      onDone?.();
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} data-testid={testId} className="space-y-4">
      {FIELDS.map(([k, label, type]) => (
        <Input
          key={k}
          type={type}
          required={k !== "subject"}
          placeholder={label}
          value={form[k]}
          onChange={set(k)}
          data-testid={`${testId}-${k}`}
          className="h-11 rounded-none border-[#d9d9d9] bg-white font-inter text-[15px] transition-[border-color,box-shadow] duration-300 focus-visible:border-km-red focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      ))}
      <Textarea
        placeholder="Message"
        value={form.message}
        onChange={set("message")}
        rows={6}
        data-testid={`${testId}-message`}
        className="rounded-none border-[#d9d9d9] bg-white font-inter text-[15px] transition-[border-color] duration-300 focus-visible:border-km-red focus-visible:ring-0 focus-visible:ring-offset-0"
      />
      <Button
        type="submit"
        disabled={loading}
        data-testid={`${testId}-submit`}
        className="group h-12 rounded-none bg-km-red px-10 font-inter text-[15px] font-semibold text-white transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-km-redDark"
      >
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />}
        Send
      </Button>
    </form>
  );
};
