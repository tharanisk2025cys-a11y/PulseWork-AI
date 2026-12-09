
import { Link } from "react-router-dom";
import { useState } from "react";

import {
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Users,
  Menu,
  X,
  Code2,
  Layers,
  Palette,
  Database,
  Workflow,
  Lock,
  Globe,
  Braces,
  Settings,
  FileCheck,
  Zap,
} from "lucide-react";

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);

  const features = [
    {
      icon: <ListChecks size={25} />,
      title: "Smart Task Management",
      description:
        "Create tasks, assign responsibilities, set deadlines and track progress.",
    },
    {
      icon: <FolderKanban size={25} />,
      title: "Project Management",
      description:
        "Organize projects, monitor milestones and keep every activity on track.",
    },
    {
      icon: <Users size={25} />,
      title: "Team Collaboration",
      description:
        "Connect managers and employees through one centralized workspace.",
    },
    {
      icon: <Sparkles size={25} />,
      title: "AI Document Assistant",
      description:
        "Summarize uploaded documents and get answers from document content.",
    },
    {
      icon: <ShieldCheck size={25} />,
      title: "Secure Workspace",
      description:
        "Support organizational access control, user roles and activity tracking.",
    },
    {
      icon: <CheckCircle2 size={25} />,
      title: "Progress Tracking",
      description:
        "Understand pending, active, completed and overdue work at a glance.",
    },
  ];

  const technologies = [
    {
      icon: <Code2 size={25} />,
      title: "React & JSX",
      description: "Build dynamic interfaces using reusable React components.",
      category: "Frontend",
    },
    {
      icon: <Layers size={25} />,
      title: "Virtual DOM",
      description: "Efficiently update the user interface through React rendering.",
      category: "React",
    },
    {
      icon: <Palette size={25} />,
      title: "Tailwind CSS",
      description: "Create responsive and modern interfaces with utility classes.",
      category: "Styling",
    },
    {
      icon: <Braces size={25} />,
      title: "shadcn/ui",
      description: "Create reusable and accessible interface components.",
      category: "UI Components",
    },
    {
      icon: <Workflow size={25} />,
      title: "State & Props",
      description: "Manage component data and share information between components.",
      category: "React",
    },
    {
      icon: <Zap size={25} />,
      title: "React Hooks",
      description: "Use useState and useEffect to manage state and side effects.",
      category: "React",
    },
    {
      icon: <FileCheck size={25} />,
      title: "React Hook Form",
      description: "Handle forms efficiently with controlled validation workflows.",
      category: "Forms",
    },
    {
      icon: <ShieldCheck size={25} />,
      title: "Zod Validation",
      description: "Validate form data using structured validation schemas.",
      category: "Validation",
    },
    {
      icon: <Globe size={25} />,
      title: "React Router",
      description: "Navigate between application pages without full page reloads.",
      category: "Routing",
    },
    {
      icon: <Database size={25} />,
      title: "Axios",
      description: "Communicate with backend APIs and exchange application data.",
      category: "API",
    },
    {
      icon: <Settings size={25} />,
      title: "Centralized Config",
      description: "Manage API URLs and application settings in one place.",
      category: "Architecture",
    },
    {
      icon: <Lock size={25} />,
      title: "Security Measures",
      description: "Implement authentication, authorization and secure data handling.",
      category: "Security",
    },
  ];

  const workflow = [
    ["01", "Create Projects", "Managers organize work into projects."],
    ["02", "Assign Tasks", "Tasks are assigned to the right employees."],
    ["03", "Track Progress", "Managers monitor work and employees update their tasks."],
  ];

  return (
    <div className="min-h-screen bg-[#FFF1E4] text-[#49333B] overflow-hidden">

      {/* NAVBAR */}

      <nav className="sticky top-0 z-50 bg-[#FFF1E4]/95 backdrop-blur-lg border-b border-[#EDBECA]">

        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          <Link to="/" className="text-2xl font-extrabold tracking-tight">
            Pulse<span className="text-[#CB7087]">Works</span>
            <span className="text-[#CB7087]"> AI</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-semibold">
            <a href="#home" className="hover:text-[#CB7087]">Home</a>
            <a href="#about" className="hover:text-[#CB7087]">About</a>
            <a href="#features" className="hover:text-[#CB7087]">Features</a>
            <a href="#technologies" className="hover:text-[#CB7087]">Technologies</a>
          </div>

          <div className="hidden md:flex items-center gap-4">

            <Link
              to="/login"
              className="px-5 py-2.5 font-semibold text-[#CB7087] hover:bg-[#FFD6DC] rounded-full"
            >
              Login
            </Link>

            <Link
              to="/signup"
              className="bg-[#CB7087] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[#B65C76] shadow-md"
            >
              Get Started
            </Link>

          </div>

          <button
            className="md:hidden text-[#CB7087]"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>

        </div>

        {menuOpen && (
          <div className="md:hidden px-6 pb-5 flex flex-col gap-4 bg-[#FFF1E4] border-t border-[#EDBECA]">

            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#technologies" onClick={() => setMenuOpen(false)}>Technologies</a>

            <Link to="/login">Login</Link>

            <Link
              to="/signup"
              className="text-[#CB7087] font-bold"
            >
              Get Started
            </Link>

          </div>
        )}

      </nav>


      {/* HERO SECTION */}

      <section
        id="home"
        className="max-w-7xl mx-auto px-6 py-20 md:py-28 grid md:grid-cols-2 gap-14 items-center"
      >

        <div className="animate-fade-up">

          <span className="inline-flex items-center gap-2 bg-[#FFD6DC] text-[#A94F6A] px-4 py-2 rounded-full text-sm font-semibold">
            <Sparkles size={17} />
            Your Intelligent Workspace
          </span>

          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mt-7">

            Work smarter.

            <br />

            <span className="text-[#CB7087]">
              Achieve more.
            </span>

          </h1>

          <p className="text-[#795C66] text-lg leading-8 mt-6 max-w-xl">

            Bring projects, tasks, teams and documents together in one
            secure workspace. Let PulseWorks AI help your organization
            stay connected, organized and productive.

          </p>

          <div className="flex flex-wrap gap-4 mt-8">

            <Link
              to="/signup"
              className="bg-[#CB7087] text-white px-7 py-3.5 rounded-full font-semibold flex items-center gap-2 hover:bg-[#B65C76] shadow-lg shadow-[#EDBECA]"
            >
              Get Started
              <ArrowRight size={19} />
            </Link>

            <a
              href="#features"
              className="border border-[#CB7087] text-[#CB7087] px-7 py-3.5 rounded-full font-semibold hover:bg-[#FFD6DC]"
            >
              Explore Features
            </a>

          </div>

          <div className="flex flex-wrap gap-5 mt-9 text-sm text-[#795C66]">

            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-[#CB7087]" />
              Team Collaboration
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-[#CB7087]" />
              AI Assistance
            </span>

          </div>

        </div>


        {/* HERO IMAGE */}

        <div className="relative animate-float">

          <div className="absolute -top-8 -right-5 w-36 h-36 bg-[#EDBECA] rounded-full blur-3xl opacity-70" />

          <div className="absolute -bottom-8 -left-5 w-40 h-40 bg-[#CB7087] rounded-full blur-3xl opacity-20" />

          <div className="relative bg-white rounded-3xl p-4 md:p-6 shadow-2xl border border-[#EDBECA]">

            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1100&q=85"
              alt="Team collaborating in an office"
              className="rounded-2xl w-full h-64 md:h-80 object-cover"
            />

            <div className="bg-[#FFF1E4] rounded-2xl shadow-lg p-4 mt-4 flex items-center justify-between">

              <div>
                <p className="text-sm text-[#795C66]">Team Productivity</p>
                <p className="text-2xl font-bold mt-1">Work in sync</p>
              </div>

              <div className="bg-[#FFD6DC] text-[#CB7087] rounded-xl p-3">
                <CheckCircle2 size={28} />
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ABOUT SECTION */}

      <section id="about" className="bg-[#FFD6DC]/50 py-20">

        <div className="max-w-5xl mx-auto px-6 text-center">

          <span className="text-[#CB7087] font-bold uppercase tracking-widest text-sm">
            About PulseWorks AI
          </span>

          <h2 className="text-3xl md:text-4xl font-extrabold mt-4">
            Everything your team needs, in one place
          </h2>

          <p className="text-[#795C66] leading-8 text-lg mt-6 max-w-3xl mx-auto">

            PulseWorks AI is an enterprise workspace platform that brings
            project planning, task allocation, team collaboration and
            AI-powered document assistance into one centralized application.
            Managers can coordinate work while employees can focus on their
            assigned responsibilities.

          </p>

        </div>

      </section>


      {/* FEATURES */}

      <section id="features" className="max-w-7xl mx-auto px-6 py-20">

        <div className="text-center mb-12">

          <span className="text-[#CB7087] font-bold uppercase tracking-widest text-sm">
            Our Features
          </span>

          <h2 className="text-3xl md:text-4xl font-extrabold mt-3">
            A smarter way to work together
          </h2>

          <p className="text-[#795C66] mt-4">
            Powerful tools designed to make everyday work simpler.
          </p>

        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {features.map((feature, index) => (

            <div
              key={feature.title}
              className="bg-white border border-[#EDBECA] rounded-2xl p-7 hover:-translate-y-2 hover:shadow-xl transition-all duration-300 animate-fade-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >

              <div className="bg-[#FFD6DC] text-[#CB7087] w-14 h-14 rounded-2xl flex items-center justify-center">

                {feature.icon}

              </div>

              <h3 className="font-bold text-xl mt-5">
                {feature.title}
              </h3>

              <p className="text-[#795C66] leading-7 mt-3">
                {feature.description}
              </p>

            </div>

          ))}

        </div>

      </section>


      {/* TECHNOLOGY STACK */}

      <section id="technologies" className="bg-[#FFD6DC]/45 py-20">

        <div className="max-w-7xl mx-auto px-6">

          <div className="text-center mb-14">

            <span className="inline-flex items-center gap-2 bg-white text-[#CB7087] px-4 py-2 rounded-full text-sm font-bold">
              <Code2 size={17} />
              Technology Stack
            </span>

            <h2 className="text-3xl md:text-5xl font-extrabold mt-6 leading-tight">

              Built with Modern

              <span className="text-[#CB7087]"> Technologies.</span>

            </h2>

            <p className="text-[#795C66] text-lg mt-5 max-w-2xl mx-auto leading-8">

              Make sure you use these technologies to build a modern,
              scalable, responsive and secure enterprise workspace.

            </p>

          </div>


          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">

            {technologies.map((tech, index) => (

              <div
                key={tech.title}
                className="bg-white border border-[#EDBECA] rounded-2xl p-6 hover:-translate-y-2 hover:shadow-xl transition-all duration-300 animate-fade-up"
                style={{ animationDelay: `${index * 70}ms` }}
              >

                <div className="flex items-center justify-between">

                  <div className="bg-[#FFD6DC] text-[#CB7087] w-12 h-12 rounded-xl flex items-center justify-center">
                    {tech.icon}
                  </div>

                  <span className="text-xs font-semibold text-[#CB7087] bg-[#FFF1E4] px-3 py-1 rounded-full">
                    {tech.category}
                  </span>

                </div>

                <h3 className="font-bold text-lg mt-5 text-[#49333B]">
                  {tech.title}
                </h3>

                <p className="text-sm text-[#795C66] leading-6 mt-2">
                  {tech.description}
                </p>

              </div>

            ))}

          </div>


          <div className="mt-12 text-center">

            <p className="text-[#795C66] text-sm">
              Modern frontend architecture • Reusable components • Secure development
            </p>

          </div>

        </div>

      </section>


      {/* WORKFLOW */}

      <section id="how-it-works" className="bg-[#FFF1E4] py-20">

        <div className="max-w-6xl mx-auto px-6">

          <div className="text-center mb-12">

            <span className="text-[#CB7087] font-bold uppercase tracking-widest text-sm">
              Simple Workflow
            </span>

            <h2 className="text-3xl md:text-4xl font-extrabold mt-4">
              How PulseWorks AI Works
            </h2>

            <p className="text-[#795C66] mt-4">
              A simple workflow connecting managers and employees.
            </p>

          </div>


          <div className="grid md:grid-cols-3 gap-6">

            {workflow.map(([number, title, description]) => (

              <div
                key={number}
                className="bg-white border border-[#EDBECA] p-8 rounded-2xl text-center hover:shadow-lg transition"
              >

                <div className="mx-auto bg-[#CB7087] text-white w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg">

                  {number}

                </div>

                <h3 className="font-bold text-xl mt-5">
                  {title}
                </h3>

                <p className="text-[#795C66] mt-3 leading-7">
                  {description}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* CALL TO ACTION */}

      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="bg-[#CB7087] rounded-3xl p-9 md:p-16 text-white text-center shadow-xl">

          <Sparkles size={35} className="mx-auto mb-5" />

          <h2 className="text-3xl md:text-5xl font-extrabold">
            Bring Your Team Together
          </h2>

          <p className="mt-5 text-white/90 max-w-2xl mx-auto leading-8">

            Organize your projects, manage tasks and make teamwork
            more effective with PulseWorks AI.

          </p>

          <Link
            to="/signup"
            className="inline-flex items-center gap-2 mt-8 bg-white text-[#CB7087] px-8 py-4 rounded-full font-bold hover:bg-[#FFF1E4]"
          >

            Get Started
            <ArrowRight size={19} />

          </Link>

        </div>

      </section>


      {/* FOOTER */}

      <footer className="bg-[#49333B] text-white py-9">

        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-5">

          <p className="font-bold text-2xl">

            Pulse<span className="text-[#EDBECA]">Works</span>
            <span className="text-[#FFD6DC]"> AI</span>

          </p>

          <div className="flex gap-6 text-sm text-white/80">

            <Link to="/login" className="hover:text-[#EDBECA]">
              Login
            </Link>

            <Link to="/signup" className="hover:text-[#EDBECA]">
              Sign Up
            </Link>

          </div>

          <p className="text-white/60 text-sm">

            © {new Date().getFullYear()} PulseWorks AI. All rights reserved.

          </p>

        </div>

      </footer>

    </div>
  );
}

export default Landing;
