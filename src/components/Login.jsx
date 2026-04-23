// "use client";
// import { useState } from "react";

// function LoginPage({ onLogin }) {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     setTimeout(() => {
//       const users = JSON.parse(process.env.NEXT_PUBLIC_USERS || "[]");

//       const validUser = users.find(
//         (u) => u.email === email && u.password === password
//       );

//       if (validUser) {
//         onLogin(validUser);
//       } else {
//         setError("Invalid email or password. Please try again.");
//       }

//       setLoading(false);
//     }, 900);
//   };

//   return (
//     <div className="min-h-screen bg-[#0D0F14] flex items-center justify-center p-6">
//       <div className="w-full max-w-sm animate-slide-up">
//         <div className="text-center mb-8">
//           <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-500/15 mb-4 overflow-hidden">
//             <img
//               src="/bpLogo.jpeg"
//               alt="BP Logo"
//               className="w-full h-full object-contain"
//             />
//           </div>
//           <h1 className="text-2xl font-bold text-[#F0F2F8]">
//             Breathe Pakistan
//           </h1>
//           <p className="text-sm text-[#5A607A] mt-1">
//             Sign in to access the dashboard
//           </p>
//         </div>
//         <div className="bg-[#13161E] border border-white rounded-2xl p-7 shadow-2xl">
//           {error && (
//             <div className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 mb-5 animate-fade-in">
//               <span className="text-red-400 text-sm shrink-0">⚠</span>
//               <p className="text-xs text-red-400">{error}</p>
//             </div>
//           )}
//           <form onSubmit={handleSubmit} className="flex flex-col gap-5">
//             <div className="flex flex-col gap-1.5">
//               <label className="text-[0.7rem] font-semibold text-[#8890AA] uppercase tracking-wider">
//                 Email Address
//               </label>
//               <input
//                 type="email"
//                 required
//                 value={email}
//                 onChange={(e) => {
//                   setEmail(e.target.value);
//                   setError("");
//                 }}
//                 placeholder="admin@breathepakistan.com"
//                 className="w-full bg-[#1A1D27] border border-[#252836] rounded-xl px-4 py-3 text-sm text-[#D0D5E8] placeholder-[#3A3F55] focus:outline-none focus:border-blue-500/60 transition-colors"
//               />
//             </div>

//             <div className="flex flex-col gap-1.5">
//               <label className="text-[0.7rem] font-semibold text-[#8890AA] uppercase tracking-wider">
//                 Password
//               </label>
//               <div className="relative">
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   required
//                   value={password}
//                   onChange={(e) => {
//                     setPassword(e.target.value);
//                     setError("");
//                   }}
//                   placeholder="••••••••"
//                   className="w-full bg-[#1A1D27] border border-[#252836] rounded-xl px-4 py-3 pr-11 text-sm text-[#D0D5E8] placeholder-[#3A3F55] focus:outline-none focus:border-blue-500/60 transition-colors"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword((p) => !p)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A607A] hover:text-[#D0D5E8] transition-colors text-sm w-7 h-7 flex items-center justify-center"
//                 >
//                   {showPassword ? "🙈" : "👁️"}
//                 </button>
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full bg-blue-500 hover:bg-blue-400 disabled:opacity-60 disabled:cursor-default rounded-xl text-white py-3 text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 mt-1"
//             >
//               {loading ? (
//                 <>
//                   <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
//                   Signing in…
//                 </>
//               ) : (
//                 "Sign In →"
//               )}
//             </button>
//           </form>
//         </div>

//         <p className="text-center text-xs text-[#3A3F55] mt-5">
//           Breathe Pakistan Conference Management
//         </p>
//       </div>
//     </div>
//   );
// }

// export default LoginPage;

"use client";
import { useState, useEffect } from "react";

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("bp_user");

    if (savedUser) {
      onLogin(JSON.parse(savedUser));
    }
  }, [onLogin]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      const users = JSON.parse(process.env.NEXT_PUBLIC_USERS || "[]");

      const validUser = users.find(
        (u) => u.email === email && u.password === password
      );

      if (validUser) {
        // ✅ Save login in localStorage
        localStorage.setItem("bp_user", JSON.stringify(validUser));

        onLogin(validUser);
      } else {
        setError("Invalid email or password. Please try again.");
      }

      setLoading(false);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-[#0D0F14] flex items-center justify-center p-6">
      <div className="w-full max-w-sm animate-slide-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-500/15 mb-4 overflow-hidden">
            <img
              src="/bpLogo.jpeg"
              alt="BP Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <h1 className="text-2xl font-bold text-[#F0F2F8]">
            Breathe Pakistan
          </h1>

          <p className="text-sm text-[#5A607A] mt-1">
            Sign in to access the dashboard
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#13161E] border border-white rounded-2xl p-7 shadow-2xl">
          {/* Error */}
          {error && (
            <div className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 mb-5 animate-fade-in">
              <span className="text-red-400 text-sm shrink-0">⚠</span>
              <p className="text-xs text-red-400">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.7rem] font-semibold text-[#8890AA] uppercase tracking-wider">
                Email Address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="admin@breathepakistan.com"
                className="w-full bg-[#1A1D27] border border-[#252836] rounded-xl px-4 py-3 text-sm text-[#D0D5E8] placeholder-[#3A3F55] focus:outline-none focus:border-blue-500/60 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[0.7rem] font-semibold text-[#8890AA] uppercase tracking-wider">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="••••••••"
                  className="w-full bg-[#1A1D27] border border-[#252836] rounded-xl px-4 py-3 pr-11 text-sm text-[#D0D5E8] placeholder-[#3A3F55] focus:outline-none focus:border-blue-500/60 transition-colors"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A607A] hover:text-[#D0D5E8] transition-colors text-sm w-7 h-7 flex items-center justify-center"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-400 disabled:opacity-60 disabled:cursor-default rounded-xl text-white py-3 text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 mt-1"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In →"
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[#3A3F55] mt-5">
          Breathe Pakistan Conference Management
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
