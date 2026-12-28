import { useState, useRef, useEffect } from "react";
import { Sprout, BookOpen, BarChart3, LogOut, ChevronDown, Calendar, CalendarDays, Shield, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";
import FeedbackDialog from "@/components/feedback-dialog";

interface NavigationHeaderProps {
  currentTab: "journal" | "reports" | "security";
}

export default function NavigationHeader({ currentTab }: NavigationHeaderProps) {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [reportsOpen, setReportsOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    await authClient.signOut();
    queryClient.clear();
    setLocation("/sign-in");
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setReportsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isMonthly = location === "/counselor-reports";
  const isAnnual = location === "/annual-report";
  const isReportsActive = isMonthly || isAnnual;

  return (
    <>
      {/* Desktop Header */}
      <header className="bg-sage-800 shadow-xs sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Sprout className="text-white h-8 w-8 mr-3" />
              <h1 className="text-white font-display font-semibold text-xl">ReflectAI</h1>
            </div>
            <div className="flex items-center space-x-4">
              <nav className="hidden md:flex space-x-6 items-center">
                <Link href="/journal">
                  <Button
                    variant="ghost"
                    className={`hover:text-beige-100 transition-colors duration-200 font-medium ${
                      currentTab === "journal" ? "text-black bg-white/20" : "text-white"
                    }`}
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Journal
                  </Button>
                </Link>

                {/* Reports Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <Button
                    variant="ghost"
                    onClick={() => setReportsOpen((o) => !o)}
                    className={`hover:text-beige-100 transition-colors duration-200 font-medium ${
                      isReportsActive ? "text-black bg-white/20" : "text-white"
                    }`}
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Counselor Reports
                    <ChevronDown className={`w-3.5 h-3.5 ml-1.5 transition-transform duration-200 ${reportsOpen ? "rotate-180" : ""}`} />
                  </Button>

                  {reportsOpen && (
                    <div className="absolute left-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-beige-200 overflow-hidden z-50">
                      <Link href="/counselor-reports" onClick={() => setReportsOpen(false)}>
                        <button
                          className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors duration-150 ${
                            isMonthly ? "bg-sage-50 text-sage-800 font-medium" : "text-gray-700 hover:bg-beige-50"
                          }`}
                        >
                          <Calendar className="w-4 h-4 text-sage-600 shrink-0" />
                          Monthly
                        </button>
                      </Link>
                      <Link href="/annual-report" onClick={() => setReportsOpen(false)}>
                        <button
                          className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors duration-150 ${
                            isAnnual ? "bg-sage-50 text-sage-800 font-medium" : "text-gray-700 hover:bg-beige-50"
                          }`}
                        >
                          <CalendarDays className="w-4 h-4 text-sage-600 shrink-0" />
                          Annual
                        </button>
                      </Link>
                    </div>
                  )}
                </div>
              </nav>
              <div className="flex items-center space-x-3">
                <Link href="/security" className="hidden md:block">
                  <Button
                    variant="ghost"
                    className={`hover:text-beige-100 transition-colors duration-200 font-medium ${
                      currentTab === "security" ? "text-black bg-white/20" : "text-white"
                    }`}
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Security
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => setFeedbackOpen(true)}
                  className="hidden md:inline-flex text-white hover:text-beige-100 transition-colors duration-200 font-medium"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Feedback
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="text-white hover:text-beige-100 transition-colors duration-200"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <nav className="md:hidden bg-sage-800 border-t border-sage-700">
        <div className="flex justify-around py-3">
          <Link href="/journal">
            <Button
              variant="ghost"
              className={`transition-colors duration-200 font-medium flex flex-col items-center ${
                currentTab === "journal" ? "text-black bg-white/20" : "text-white hover:text-beige-100"
              }`}
            >
              <BookOpen className="w-5 h-5 mb-1" />
              <span className="text-xs">Journal</span>
            </Button>
          </Link>
          <Link href="/counselor-reports">
            <Button
              variant="ghost"
              className={`transition-colors duration-200 font-medium flex flex-col items-center ${
                isMonthly ? "text-black bg-white/20" : "text-white hover:text-beige-100"
              }`}
            >
              <Calendar className="w-5 h-5 mb-1" />
              <span className="text-xs">Monthly</span>
            </Button>
          </Link>
          <Link href="/annual-report">
            <Button
              variant="ghost"
              className={`transition-colors duration-200 font-medium flex flex-col items-center ${
                isAnnual ? "text-black bg-white/20" : "text-white hover:text-beige-100"
              }`}
            >
              <CalendarDays className="w-5 h-5 mb-1" />
              <span className="text-xs">Annual</span>
            </Button>
          </Link>
          <Link href="/security">
            <Button
              variant="ghost"
              className={`transition-colors duration-200 font-medium flex flex-col items-center ${
                currentTab === "security" ? "text-black bg-white/20" : "text-white hover:text-beige-100"
              }`}
            >
              <Shield className="w-5 h-5 mb-1" />
              <span className="text-xs">Security</span>
            </Button>
          </Link>
          <Button
            variant="ghost"
            onClick={() => setFeedbackOpen(true)}
            className="transition-colors duration-200 font-medium flex flex-col items-center text-white hover:text-beige-100"
          >
            <MessageSquare className="w-5 h-5 mb-1" />
            <span className="text-xs">Feedback</span>
          </Button>
        </div>
      </nav>

      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </>
  );
}
