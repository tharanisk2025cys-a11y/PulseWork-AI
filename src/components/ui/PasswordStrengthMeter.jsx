import { Check, X } from "lucide-react";

export function evaluatePasswordStrength(password = "") {
  const checks = [
    {
      key: "length",
      label: "At least 8 characters",
      passed: password.length >= 8,
    },
    {
      key: "upper",
      label: "Uppercase letter (A-Z)",
      passed: /[A-Z]/.test(password),
    },
    {
      key: "lower",
      label: "Lowercase letter (a-z)",
      passed: /[a-z]/.test(password),
    },
    {
      key: "number",
      label: "Number (0-9)",
      passed: /[0-9]/.test(password),
    },
    {
      key: "special",
      label: "Special character (!@#$...)",
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const score = checks.filter((c) => c.passed).length;

  let label = "Weak";
  let colorClass = "bg-red-500";
  let textClass = "text-red-600";

  if (score >= 5) {
    label = "Strong";
    colorClass = "bg-green-500";
    textClass = "text-green-700";
  } else if (score >= 4) {
    label = "Good";
    colorClass = "bg-emerald-500";
    textClass = "text-emerald-700";
  } else if (score >= 3) {
    label = "Fair";
    colorClass = "bg-amber-500";
    textClass = "text-amber-700";
  }

  return {
    score,
    maxScore: checks.length,
    percentage: Math.round((score / checks.length) * 100),
    label,
    colorClass,
    textClass,
    checks,
  };
}

function PasswordStrengthMeter({ password = "" }) {
  if (!password) return null;

  const { score, maxScore, label, colorClass, textClass, checks } =
    evaluatePasswordStrength(password);

  return (
    <div className="mt-2.5 p-3 rounded-xl bg-[#FFF1E4]/70 border border-[#EDBECA] space-y-2.5">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-[#795C66]">Password Strength</span>
        <span className={textClass}>
          {label} ({score}/{maxScore})
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: maxScore }).map((_, index) => (
          <div
            key={index}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index < score ? colorClass : "bg-[#EDBECA]/60"
            }`}
          />
        ))}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
        {checks.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 ${
              rule.passed ? "text-green-700" : "text-[#795C66]"
            }`}
          >
            {rule.passed ? (
              <Check size={13} className="text-green-600 shrink-0" />
            ) : (
              <X size={13} className="text-[#CB7087] shrink-0" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PasswordStrengthMeter;
