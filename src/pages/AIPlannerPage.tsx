import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  PlusCircle,
  Send,
  Sliders,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AI_SUGGESTED_PROMPTS,
  AIStructuredResponse,
  generateAIPlanResponse,
} from '../data/aiPlanner';
import { formatINR } from '../utils/format';
import { SafeImage } from '../components/ui/SafeImage';
import { PageTransition } from '../components/ui/PageTransition';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  plan?: AIStructuredResponse;
}

export const AIPlannerPage: React.FC = () => {
  const { vendors, searchQuery, events, activeEventId, addVendorToEventFunction, createEvent, showToast } =
    useApp();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'ai',
      text: "Hello! I'm your UTSAVLY Event Planner. Tell me what you're celebrating, your budget and guest count. I'll help you organize everything step by step.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [editableAllocations, setEditableAllocations] = useState<Record<string, number>>({});
  const [checklistOpen, setChecklistOpen] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const responsePlan = generateAIPlanResponse(trimmed, vendors, {
        location: searchQuery.location,
        guests: searchQuery.guests,
        budget: searchQuery.budget,
      });

      const msgId = `ai-${Date.now()}`;
      const initAlloc: Record<string, number> = {};
      responsePlan.budgetDistribution.forEach((slice) => {
        initAlloc[`${msgId}-${slice.id}`] = slice.amount;
      });
      setEditableAllocations((prev) => ({ ...prev, ...initAlloc }));
      setChecklistOpen((prev) => ({ ...prev, [msgId]: true }));

      setMessages((prev) => [
        ...prev,
        {
          id: msgId,
          sender: 'ai',
          text: responsePlan.headlineText,
          plan: responsePlan,
        },
      ]);
      setIsTyping(false);
    }, 520);
  };

  const handleAddAllToWorkspace = (plan: AIStructuredResponse) => {
    const recVendors = plan.recommendedVendorIds
      .map((id) => vendors.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));

    const targetEvent = events.find((e) => e.id === activeEventId);
    if (targetEvent && targetEvent.functions.length > 0) {
      const targetFn =
        targetEvent.functions.find((f) => f.name.toLowerCase() === 'wedding') ||
        targetEvent.functions[0];
      recVendors.forEach((v) => {
        addVendorToEventFunction(targetEvent.id, targetFn.id, v);
      });
      showToast(
        'AI Plan Added to My Events',
        `${recVendors.length} recommended vendors added to ${targetEvent.name}.`,
        'success'
      );
      navigate('/my-events');
    } else {
      createEvent({
        id: `evt-ai-${Date.now()}`,
        name: `AI ${plan.summary.eventType} Plan`,
        type: 'Wedding',
        date: searchQuery.date || '2027-02-07',
        location: plan.summary.location,
        guestCount: plan.summary.guests,
        totalBudget: plan.summary.totalBudget,
        description: plan.summary.note,
        createdAt: new Date().toISOString().slice(0, 10),
        functions: [
          {
            id: `fn-${Date.now()}`,
            name: 'Wedding',
            date: searchQuery.date || '2027-02-07',
            timeSlot: '08:00 AM – 03:00 PM',
            venueName: recVendors[0]?.name || 'To Be Confirmed',
            allocatedBudget: plan.summary.totalBudget,
            vendors: recVendors.map((v) => ({
              vendorId: v.id,
              vendorName: v.name,
              category: v.category,
              allocatedAmount:
                v.priceUnit === 'per plate' ? v.startingPrice * plan.summary.guests : v.startingPrice,
              paidAmount: 0,
              status: 'Shortlisted',
            })),
            checklist: plan.checklist.map((c, idx) => ({
              id: `ai-chk-${idx}`,
              title: c,
              completed: false,
              dueLabel: 'Upcoming',
            })),
          },
        ],
      });
      navigate('/my-events');
    }
  };

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="glass-card rounded-3xl shadow-xl overflow-hidden flex flex-col min-h-[78vh]">
          {/* Header */}
          <div className="px-5 sm:px-7 py-4 bg-gradient-to-r from-[#762C40] via-[#5F2233] to-[#4A1826] border-b border-[#D5AA70]/35 text-[#FFF7F5] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 border border-[#D5AA70]/45 flex items-center justify-center">
                <Bot className="w-5 h-5 text-[#D5AA70]" />
              </div>
              <div>
                <h1 className="font-serif-editorial text-xl font-semibold text-[#FFF7F5]">
                  UTSAVLY AI Event Organizer
                </h1>
                <p className="text-xs text-[#F5DCD9]">
                  Simulated assistant powered by our verified Hyderabad marketplace catalog
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                sendPrompt(
                  'I want to organize a wedding in Hyderabad for 300 guests with a budget of ₹5 lakh. I need a venue, catering, decoration, photography and makeup.'
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D5AA70] text-[#2C161D] hover:bg-[#E8B7B7] transition-colors text-xs font-bold cursor-pointer shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Run ₹5 Lakh Wedding Demo
            </button>
          </div>

          {/* Suggested Prompts Bar */}
          <div className="px-5 sm:px-7 py-3 bg-[#FFF7F5] border-b border-[#E8B7B7]/60 flex items-center gap-2 overflow-x-auto">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5058] shrink-0">
              Try asking:
            </span>
            {AI_SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendPrompt(prompt)}
                className="px-3 py-1.5 rounded-full bg-white border border-[#E8B7B7] hover:border-[#762C40] text-xs font-medium text-[#2C161D] whitespace-nowrap transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 p-5 sm:p-7 space-y-6 overflow-y-auto bg-[#FFF7F5]/60">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-xl luxury-gradient-btn text-[#FFF7F5] flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-3xl space-y-4 ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-[#762C40] to-[#923B53] text-[#FFF7F5] px-4 py-3 rounded-2xl rounded-tr-sm text-sm shadow-md'
                      : 'flex-1'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    <p>{msg.text}</p>
                  ) : (
                    <div className="space-y-4">
                      <div className="glass-card rounded-2xl rounded-tl-sm p-4 sm:p-5 text-sm text-[#2C161D] leading-relaxed">
                        {msg.text}
                      </div>

                      {msg.plan && (() => {
                        const plan = msg.plan;
                        const recVendors = plan.recommendedVendorIds
                          .map((id) => vendors.find((v) => v.id === id))
                          .filter((v): v is NonNullable<typeof v> => Boolean(v));
                        const optVendors = plan.optionalVendorIds
                          .map((id) => vendors.find((v) => v.id === id))
                          .filter((v): v is NonNullable<typeof v> => Boolean(v));

                        const currentAllocatedTotal = plan.budgetDistribution.reduce(
                          (sum, slice) =>
                            sum + (editableAllocations[`${msg.id}-${slice.id}`] ?? slice.amount),
                          0
                        );
                        const catalogEstimate = recVendors.reduce(
                          (sum, v) =>
                            sum +
                            (v.priceUnit === 'per plate'
                              ? v.startingPrice * plan.summary.guests
                              : v.startingPrice),
                          0
                        );
                        const remaining = plan.summary.totalBudget - catalogEstimate;

                        return (
                          <div className="space-y-4">
                            {/* 1. Requirements Summary & Cost Overview */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              <div className="glass-card rounded-2xl p-3.5">
                                <p className="text-[11px] text-[#6E5058]">Celebration</p>
                                <p className="text-sm font-bold text-[#2C161D] mt-0.5">
                                  {plan.summary.eventType}
                                </p>
                              </div>
                              <div className="glass-card rounded-2xl p-3.5">
                                <p className="text-[11px] text-[#6E5058]">Location & Guests</p>
                                <p className="text-sm font-bold text-[#2C161D] mt-0.5">
                                  {plan.summary.guests} · {plan.summary.location.split(',')[0]}
                                </p>
                              </div>
                              <div className="glass-card rounded-2xl p-3.5">
                                <p className="text-[11px] text-[#6E5058]">Est. Package Total</p>
                                <p className="text-sm font-bold text-[#762C40] mt-0.5">
                                  {formatINR(catalogEstimate)}
                                </p>
                              </div>
                              <div className="bg-[#762C40] border border-[#D5AA70]/45 rounded-2xl p-3.5 text-[#FFF7F5]">
                                <p className="text-[11px] text-[#E8B7B7]">Remaining Buffer</p>
                                <p className="text-sm font-bold text-[#FFF7F5] mt-0.5">
                                  {remaining >= 0 ? formatINR(remaining) : `-${formatINR(Math.abs(remaining))}`}
                                </p>
                              </div>
                            </div>

                            {/* 2. Editable Budget Distribution */}
                            <div className="glass-card rounded-2xl p-5 space-y-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <Sliders className="w-4 h-4 text-[#762C40]" />
                                  <h3 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
                                    Editable Budget Distribution
                                  </h3>
                                </div>
                                <span className="text-xs font-semibold text-[#762C40] bg-[#E8B7B7]/35 border border-[#E8B7B7] px-3 py-1 rounded-full">
                                  Allocated: {formatINR(currentAllocatedTotal)} /{' '}
                                  {formatINR(plan.summary.totalBudget)}
                                </span>
                              </div>

                              <div className="space-y-3">
                                {plan.budgetDistribution.map((slice) => {
                                  const key = `${msg.id}-${slice.id}`;
                                  const val = editableAllocations[key] ?? slice.amount;
                                  return (
                                    <div key={slice.id} className="space-y-1">
                                      <div className="flex items-center justify-between text-xs sm:text-sm">
                                        <div>
                                          <span className="font-semibold text-[#2C161D]">
                                            {slice.label}
                                          </span>
                                          <span className="text-xs text-[#6E5058] ml-2 hidden sm:inline">
                                            {slice.note}
                                          </span>
                                        </div>
                                        <span className="font-bold text-[#762C40]">
                                          {formatINR(val)}
                                        </span>
                                      </div>
                                      <input
                                        type="range"
                                        min={10000}
                                        max={Math.max(plan.summary.totalBudget, 250000)}
                                        step={5000}
                                        value={val}
                                        onChange={(e) =>
                                          setEditableAllocations((prev) => ({
                                            ...prev,
                                            [key]: Number(e.target.value),
                                          }))
                                        }
                                        className="w-full accent-[#762C40]"
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* 3. Recommended Vendors from Shared Catalog */}
                            <div className="glass-card rounded-2xl p-5 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
                                  Recommended Marketplace Vendors
                                </h3>
                                <button
                                  type="button"
                                  onClick={() => handleAddAllToWorkspace(plan)}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold cursor-pointer"
                                >
                                  <PlusCircle className="w-3.5 h-3.5" />
                                  Add Plan to My Events
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {recVendors.map((v) => {
                                  const est =
                                    v.priceUnit === 'per plate'
                                      ? v.startingPrice * plan.summary.guests
                                      : v.startingPrice;
                                  return (
                                    <div
                                      key={v.id}
                                      className="border border-[#E8B7B7]/80 rounded-xl p-3 flex gap-3 bg-[#FFF7F5] hover:border-[#762C40] transition-colors"
                                    >
                                      <SafeImage
                                        src={v.coverImage}
                                        alt={v.name}
                                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                                      />
                                      <div className="flex-1 min-w-0">
                                        <Link
                                          to={`/vendor/${v.id}`}
                                          className="text-sm font-semibold text-[#2C161D] hover:text-[#762C40] truncate block"
                                        >
                                          {v.name}
                                        </Link>
                                        <p className="text-[11px] text-[#6E5058] truncate">
                                          {v.locality}
                                        </p>
                                        <div className="flex items-center justify-between mt-1.5">
                                          <span className="text-xs font-bold text-[#762C40]">
                                            Est. {formatINR(est)}
                                          </span>
                                          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#2C161D]">
                                            <Star className="w-3 h-3 text-[#D5AA70] fill-[#D5AA70]" />
                                            {v.rating.toFixed(1)}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* 4. Optional Suggestions & Expandable Checklist */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {optVendors.length > 0 && (
                                <div className="glass-card rounded-2xl p-4 space-y-2.5">
                                  <p className="text-xs font-bold uppercase tracking-wider text-[#762C40]">
                                    Optional Experience Suggestions
                                  </p>
                                  {optVendors.map((ov) => (
                                    <Link
                                      key={ov.id}
                                      to={`/vendor/${ov.id}`}
                                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFF7F5] hover:bg-[#E8B7B7]/25 border border-[#E8B7B7]/60 transition-colors text-xs"
                                    >
                                      <div>
                                        <p className="font-semibold text-[#2C161D]">{ov.name}</p>
                                        <p className="text-[#6E5058]">{ov.experienceMeta}</p>
                                      </div>
                                      <span className="font-bold text-[#762C40] shrink-0">
                                        {formatINR(ov.startingPrice)}
                                      </span>
                                    </Link>
                                  ))}
                                </div>
                              )}

                              <div className="glass-card rounded-2xl p-4 space-y-2.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setChecklistOpen((prev) => ({
                                      ...prev,
                                      [msg.id]: !prev[msg.id],
                                    }))
                                  }
                                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#762C40]"
                                >
                                  <span>Next Planning Actions</span>
                                  <ChevronDown
                                    className={`w-4 h-4 transition-transform ${
                                      checklistOpen[msg.id] ? 'rotate-180' : ''
                                    }`}
                                  />
                                </button>
                                {checklistOpen[msg.id] && (
                                  <ul className="space-y-1.5 text-xs text-[#5C3B44]">
                                    {plan.checklist.map((item) => (
                                      <li key={item} className="flex items-start gap-2">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-[#762C40] shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                                <Link
                                  to="/explore"
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#762C40] hover:underline pt-1"
                                >
                                  Compare these vendors in Explore
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-[#E8B7B7]/40 border border-[#E8B7B7] text-[#762C40] flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </motion.div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl luxury-gradient-btn text-[#FFF7F5] flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="glass-card rounded-2xl px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#762C40] animate-bounce" />
                  <span
                    className="w-2 h-2 rounded-full bg-[#D5AA70] animate-bounce"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-[#E8B7B7] animate-bounce"
                    style={{ animationDelay: '0.3s' }}
                  />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="p-4 bg-white border-t border-[#E8B7B7]/60 flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. 'I want to organize a wedding in Hyderabad for 300 guests with a budget of ₹5 lakh...'"
              className="flex-1 px-4 py-3 text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] placeholder:text-[#8A6872] rounded-xl focus:outline-none focus:border-[#762C40]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Plan</span>
            </button>
          </form>
        </div>
      </div>
    </PageTransition>
  );
};
