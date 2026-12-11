import { useState, useEffect } from "react";

import {
  Sparkles,
  ListChecks,
  FileSearch,
  MessageCircle,
  Send,
  Upload,
  Loader2,
  RefreshCw,
} from "lucide-react";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/admin/AdminSidebar";
import Navbar from "../components/admin/AdminNavbar";

const tabs = [
  {
    id: "summary",
    label: "Task Summaries",
    icon: ListChecks,
  },
  {
    id: "document",
    label: "Document Assistant",
    icon: FileSearch,
  },
  {
    id: "chat",
    label: "Ask About Projects",
    icon: MessageCircle,
  },
];

function AIAssistant() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("summary");

  const [summary, setSummary] = useState("");
  const [statistics, setStatistics] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Document Assistant state.
  const [document, setDocument] = useState(null);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [projectsLoading, setProjectsLoading] = useState(false);

  const [documentQuestion, setDocumentQuestion] = useState("");
  const [documentResult, setDocumentResult] = useState("");
  const [documentLoading, setDocumentLoading] = useState(false);
  const [documentInfo, setDocumentInfo] = useState("");

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  const [error, setError] = useState("");

  // ==================================================
  // LOAD ACCESSIBLE PROJECTS
  // ==================================================

  useEffect(() => {
    const loadProjects = async () => {
      try {
        setProjectsLoading(true);

        const response = await API.get(
          "/ai/document-projects"
        );

        if (response.data.success) {
          const accessibleProjects =
            response.data.projects || [];

          setProjects(accessibleProjects);

          // Select the first accessible project by default.
          if (accessibleProjects.length > 0) {
            setSelectedProjectId(
              accessibleProjects[0]._id
            );
          } else {
            setSelectedProjectId("");
          }
        }
      } catch (err) {
        console.error(
          "Failed to load accessible projects:",
          err
        );

        setError(
          err.response?.data?.message ||
            "Unable to load your accessible projects."
        );
      } finally {
        setProjectsLoading(false);
      }
    };

    loadProjects();
  }, []);

  // ==================================================
  // TASK SUMMARY
  // ==================================================

  const generateSummary = async () => {
    try {
      setSummaryLoading(true);
      setError("");
      setSummary("");
      setStatistics(null);

      const response = await API.post(
        "/ai/task-summary",
        {}
      );

      if (response.data.success) {
        setSummary(response.data.summary);
        setStatistics(response.data.statistics);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to generate task summary."
      );
    } finally {
      setSummaryLoading(false);
    }
  };

  // ==================================================
  // UPLOAD AND ANALYZE DOCUMENT
  // ==================================================

  const processDocument = async () => {
    if (!selectedProjectId) {
      setError("Please select a project.");
      return;
    }

    if (!document) {
      setError("Please select a PDF or DOCX document.");
      return;
    }

    try {
      setDocumentLoading(true);
      setError("");
      setDocumentResult("");
      setDocumentInfo("");

      const formData = new FormData();

      formData.append("document", document);
      formData.append("question", documentQuestion);

      // The selected project ID is sent automatically.
      // Users do not need to enter or view the ID.
      formData.append("projectId", selectedProjectId);

      const response = await API.post(
        "/ai/document-assistant",
        formData
      );

      if (response.data.success) {
        setDocumentResult(
          response.data.result || ""
        );

        setDocumentInfo(
          response.data.message || ""
        );

        if (response.data.documentId) {
          setDocumentInfo(
            `${response.data.message} | Document ID: ${response.data.documentId} | Chunks: ${response.data.totalChunks}`
          );
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to process the document."
      );
    } finally {
      setDocumentLoading(false);
    }
  };

  // ==================================================
  // ASK ABOUT EXISTING PROJECT DOCUMENTS
  // ==================================================

  const askStoredDocuments = async () => {
    if (!selectedProjectId) {
      setError("Please select a project.");
      return;
    }

    if (!documentQuestion.trim()) {
      setError("Please enter your document question.");
      return;
    }

    try {
      setDocumentLoading(true);
      setError("");
      setDocumentResult("");
      setDocumentInfo("");

      const response = await API.post(
        "/ai/ask-project-documents",
        {
          projectId: selectedProjectId,
          question: documentQuestion.trim(),
        }
      );

      if (response.data.success) {
        setDocumentResult(response.data.answer);

        setDocumentInfo(
          `Retrieved ${response.data.retrievedChunks} relevant document sections.`
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to search project documents."
      );
    } finally {
      setDocumentLoading(false);
    }
  };

  // ==================================================
  // ASK ABOUT PROJECTS
  // ==================================================

  const sendQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim() || chatLoading) return;

    const currentQuestion = question.trim();

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: currentQuestion,
      },
    ]);

    setQuestion("");
    setChatLoading(true);
    setError("");

    try {
      const response = await API.post(
        "/ai/ask-projects",
        {
          question: currentQuestion,
        }
      );

      if (response.data.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: response.data.answer,
          },
        ]);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to get an AI response."
      );
    } finally {
      setChatLoading(false);
    }
  };

  // ==================================================
  // CLEAR CHAT
  // ==================================================

  const clearChat = () => {
    setMessages([]);
    setError("");
  };

  // ==================================================
  // UI
  // ==================================================

  return (
    <div className="flex min-h-screen bg-[#FFF1E4] text-[#49333B]">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Navbar
          title="AI Assistant"
          subtitle="Your intelligent enterprise workspace assistant"
        />

        <main className="p-5 md:p-8">

          {/* HEADER */}

          <div className="mb-7">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#FFD6DC] rounded-xl text-[#CB7087]">
                <Sparkles size={27} />
              </div>

              <div>
                <h1 className="text-3xl font-bold">
                  PulseWorks AI
                </h1>

                <p className="text-[#795C66] text-sm mt-1">
                  AI-powered project and task intelligence
                </p>
              </div>
            </div>
          </div>

          {/* WELCOME */}

          <div className="bg-gradient-to-r from-[#CB7087] to-[#B65C76] rounded-2xl p-6 md:p-8 text-white mb-7">
            <h2 className="text-2xl font-bold">
              Hello, {user?.name || "there"}!
            </h2>

            <p className="text-white/85 mt-2 max-w-2xl">
              Generate task reports, understand project documents
              and ask questions about your workspace.
            </p>

            <p className="text-xs text-white/75 mt-4 uppercase tracking-wider">
              {user?.role || "Workspace User"} access
            </p>
          </div>

          {/* NAVIGATION */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setError("");
                  }}
                  className={`flex items-center gap-3 p-4 rounded-xl border transition ${
                    activeTab === tab.id
                      ? "bg-[#FFD6DC] border-[#CB7087] shadow-sm"
                      : "bg-white border-[#EDBECA] hover:bg-[#FFF8F5]"
                  }`}
                >
                  <Icon
                    size={23}
                    className="text-[#CB7087]"
                  />

                  <span className="font-semibold text-sm">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ERROR */}

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* ========================================= */}
          {/* TASK SUMMARY */}
          {/* ========================================= */}

          {activeTab === "summary" && (
            <section className="bg-white border border-[#EDBECA] rounded-2xl p-5 md:p-7">

              <div className="flex justify-between items-center flex-wrap gap-3 mb-5">
                <div>
                  <h2 className="text-xl font-bold">
                    AI Task Summaries
                  </h2>

                  <p className="text-sm text-[#795C66] mt-1">
                    Analyze task progress and identify delays.
                  </p>
                </div>

                <button
                  onClick={generateSummary}
                  disabled={summaryLoading}
                  className="flex items-center gap-2 bg-[#CB7087] hover:bg-[#B65C76] disabled:opacity-60 text-white px-5 py-3 rounded-xl"
                >
                  {summaryLoading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <Sparkles size={18} />
                  )}

                  {summaryLoading
                    ? "Analyzing..."
                    : "Generate Summary"}
                </button>
              </div>

              {statistics && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-7">
                  {[
                    ["Total Tasks", statistics.total],
                    ["Completed", statistics.completed],
                    ["In Progress", statistics.inProgress],
                    ["Pending", statistics.pending],
                    ["Under Review", statistics.underReview],
                    ["Overdue", statistics.overdue],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="bg-[#FFF1E4] p-4 rounded-xl border border-[#EDBECA]"
                    >
                      <p className="text-xs text-[#795C66]">
                        {label}
                      </p>

                      <h3 className="text-2xl font-bold mt-2">
                        {value}
                      </h3>
                    </div>
                  ))}
                </div>
              )}

              {summary ? (
                <div className="bg-[#FFF8F5] border border-[#EDBECA] rounded-xl p-5">
                  <h3 className="font-bold flex items-center gap-2 mb-4">
                    <Sparkles size={18} className="text-[#CB7087]" />
                    AI Analysis Report
                  </h3>

                  <div className="whitespace-pre-wrap text-sm leading-7">
                    {summary}
                  </div>
                </div>
              ) : (
                !summaryLoading && (
                  <div className="text-center py-12 text-[#795C66]">
                    <ListChecks
                      size={40}
                      className="mx-auto mb-3 text-[#CB7087]"
                    />

                    <p className="font-semibold">
                      No task summary generated yet
                    </p>

                    <p className="text-sm mt-1">
                      Click Generate Summary to analyze your tasks.
                    </p>
                  </div>
                )
              )}
            </section>
          )}

          {/* ========================================= */}
          {/* DOCUMENT ASSISTANT */}
          {/* ========================================= */}

          {activeTab === "document" && (
            <section className="bg-white border border-[#EDBECA] rounded-2xl p-5 md:p-7">

              <h2 className="text-xl font-bold">
                Document Assistant
              </h2>

              <p className="text-sm text-[#795C66] mt-1 mb-6">
                Upload project documents and ask AI questions.
                Authorized project members can access shared documents.
              </p>

              {/* PROJECT DROPDOWN */}

              <div className="mb-5">
                <label className="block text-sm font-semibold mb-2">
                  Select Project
                </label>

                <select
                  value={selectedProjectId}
                  onChange={(e) => {
                    setSelectedProjectId(e.target.value);
                    setDocumentResult("");
                    setDocumentInfo("");
                    setError("");
                  }}
                  disabled={
                    projectsLoading ||
                    projects.length === 0 ||
                    documentLoading
                  }
                  className="w-full border border-[#EDBECA] rounded-xl p-3 bg-white focus:outline-none focus:ring-2 focus:ring-[#CB7087] disabled:opacity-60"
                >
                  <option value="">
                    {projectsLoading
                      ? "Loading projects..."
                      : projects.length === 0
                        ? "No accessible projects found"
                        : "Choose a project"}
                  </option>

                  {projects.map((project) => (
                    <option
                      key={project._id}
                      value={project._id}
                    >
                      {project.name}
                    </option>
                  ))}
                </select>

                <p className="text-xs text-[#795C66] mt-2">
                  Only projects you are authorized to access are displayed.
                </p>
              </div>

              {/* FILE UPLOAD */}

              <label className="block border-2 border-dashed border-[#EDBECA] bg-[#FFF8F5] rounded-xl p-8 text-center cursor-pointer hover:bg-[#FFF1E4]">
                <Upload
                  size={35}
                  className="mx-auto text-[#CB7087] mb-3"
                />

                <p className="font-semibold">
                  Choose your document
                </p>

                <p className="text-xs text-[#795C66] mt-2">
                  PDF or DOCX, maximum 5 MB
                </p>

                <input
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];

                    setDocument(file || null);
                    setDocumentResult("");
                    setDocumentInfo("");
                    setError("");

                    e.target.value = "";
                  }}
                />
              </label>

              {document && (
                <div className="mt-4 p-4 bg-[#FFF1E4] rounded-xl flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm break-all">
                      {document.name}
                    </p>

                    <p className="text-xs text-[#795C66] mt-1">
                      {(document.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setDocument(null);
                      setDocumentResult("");
                      setDocumentInfo("");
                    }}
                    className="text-red-600 text-sm"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* QUESTION */}

              <div className="mt-5">
                <label className="block text-sm font-semibold mb-2">
                  What would you like to know?
                </label>

                <textarea
                  value={documentQuestion}
                  onChange={(e) =>
                    setDocumentQuestion(e.target.value)
                  }
                  placeholder="Summarize this document, identify important points, or ask a specific question..."
                  rows={4}
                  maxLength={2000}
                  className="w-full border border-[#EDBECA] rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-[#CB7087]"
                />
              </div>

              {/* UPLOAD AND ANALYZE */}

              <button
                type="button"
                onClick={processDocument}
                disabled={
                  documentLoading ||
                  !document ||
                  !selectedProjectId
                }
                className="mt-4 flex items-center gap-2 bg-[#CB7087] hover:bg-[#B65C76] disabled:opacity-50 text-white px-5 py-3 rounded-xl"
              >
                {documentLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Sparkles size={18} />
                )}

                {documentLoading
                  ? "Processing..."
                  : "Upload and Analyze Document"}
              </button>

              {/* SEARCH EXISTING DOCUMENTS */}

              <button
                type="button"
                onClick={askStoredDocuments}
                disabled={
                  documentLoading ||
                  !selectedProjectId ||
                  !documentQuestion.trim()
                }
                className="mt-3 flex items-center gap-2 border border-[#CB7087] text-[#CB7087] hover:bg-[#FFF1E4] disabled:opacity-50 px-5 py-3 rounded-xl"
              >
                <MessageCircle size={18} />

                Ask About Existing Project Documents
              </button>

              {/* RESULT */}

              {documentInfo && (
                <p className="mt-5 text-xs text-[#795C66]">
                  {documentInfo}
                </p>
              )}

              {documentResult && (
                <div className="mt-5 bg-[#FFF8F5] border border-[#EDBECA] rounded-xl p-5">
                  <h3 className="font-bold mb-3 flex items-center gap-2">
                    <Sparkles size={18} className="text-[#CB7087]" />
                    AI Document Analysis
                  </h3>

                  <div className="whitespace-pre-wrap text-sm leading-7">
                    {documentResult}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ========================================= */}
          {/* ASK AI ABOUT PROJECTS */}
          {/* ========================================= */}

          {activeTab === "chat" && (
            <section className="bg-white border border-[#EDBECA] rounded-2xl overflow-hidden">

              <div className="p-5 border-b border-[#EDBECA] flex justify-between items-center gap-3">
                <div>
                  <h2 className="font-bold text-lg">
                    Ask AI About Projects
                  </h2>

                  <p className="text-xs text-[#795C66] mt-1">
                    Ask questions about your accessible workspace data.
                  </p>
                </div>

                <button
                  onClick={clearChat}
                  className="text-xs flex items-center gap-1 text-[#CB7087] hover:underline"
                >
                  <RefreshCw size={14} />
                  Clear Chat
                </button>
              </div>

              <div className="min-h-[350px] max-h-[550px] overflow-y-auto p-5 space-y-4">

                {messages.length === 0 && (
                  <div className="text-center py-12">
                    <MessageCircle
                      size={42}
                      className="mx-auto text-[#CB7087] mb-4"
                    />

                    <h3 className="font-bold">
                      How can I help you?
                    </h3>

                    <p className="text-sm text-[#795C66] mt-2">
                      Ask about projects, task progress and deadlines.
                    </p>

                    <div className="flex flex-wrap justify-center gap-2 mt-5">
                      {[
                        "Summarize my project progress",
                        "Which tasks are overdue?",
                        "What tasks need attention?",
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => setQuestion(suggestion)}
                          className="text-xs bg-[#FFF1E4] border border-[#EDBECA] rounded-full px-3 py-2 hover:bg-[#FFD6DC]"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      message.role === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-4 text-sm whitespace-pre-wrap leading-7 ${
                        message.role === "user"
                          ? "bg-[#CB7087] text-white"
                          : "bg-[#FFF1E4] text-[#49333B]"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex items-center gap-2 text-sm text-[#795C66]">
                    <Loader2
                      size={18}
                      className="animate-spin text-[#CB7087]"
                    />
                    AI is analyzing your workspace...
                  </div>
                )}
              </div>

              <form
                onSubmit={sendQuestion}
                className="p-4 border-t border-[#EDBECA] flex gap-3"
              >
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask something about your projects..."
                  maxLength={2000}
                  className="flex-1 min-w-0 border border-[#EDBECA] rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#CB7087]"
                />

                <button
                  type="submit"
                  disabled={chatLoading || !question.trim()}
                  className="bg-[#CB7087] hover:bg-[#B65C76] disabled:opacity-50 text-white p-3 rounded-xl"
                >
                  <Send size={20} />
                </button>
              </form>
            </section>
          )}

          <p className="text-xs text-center text-[#795C66] mt-6">
            AI-generated insights may require human verification.
          </p>

        </main>
      </div>
    </div>
  );
}

export default AIAssistant;