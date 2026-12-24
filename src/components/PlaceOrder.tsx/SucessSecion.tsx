"use client";

import { CheckCircle, Printer, CalendarDays } from "lucide-react";
import InvoiceTemplate, { invoiceTitle } from "../GlobalModal/PrintableInvoice";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReactToPrint } from 'react-to-print';
import { useGetInvoiceData } from "@/hooks/Payment.mutate";

interface SuccessStateProps {
    navigate: (path: { to: string }) => void;
    isDark: boolean;
    c: any;
    orderId?: any;
    orderData?: any;
}

const SuccessState: React.FC<SuccessStateProps> = ({
    navigate, isDark, c, orderId, orderData: initialOrderData
}) => {
    // Extract actual string/number orderId whether passed as string or within orderData object
    const resolvedOrderId = useMemo(() => {
        const raw = orderId ?? initialOrderData;
        if (!raw) return "";
        if (typeof raw === "object") {
            return raw.orderId || raw.order_id || raw.id || "";
        }
        return String(raw);
    }, [orderId, initialOrderData]);

    const baseOrderData = useMemo(() => {
        if (initialOrderData && typeof initialOrderData === "object") {
            return initialOrderData;
        }
        if (orderId && typeof orderId === "object") {
            return orderId;
        }
        return null;
    }, [initialOrderData, orderId]);

    const mergeWithFallback = (existing: any, incoming: any) => {
        if (!incoming || typeof incoming !== "object") return existing || baseOrderData;

        const incomingCourses =
            (Array.isArray(incoming.ordered_courses) && incoming.ordered_courses.length > 0 ? incoming.ordered_courses : null) ||
            (Array.isArray(incoming.courses) && incoming.courses.length > 0 ? incoming.courses : null) ||
            (Array.isArray(incoming.items) && incoming.items.length > 0 ? incoming.items : null);

        const fallbackCourses =
            (existing?.ordered_courses?.length ? existing.ordered_courses : null) ||
            (existing?.courses?.length ? existing.courses : null) ||
            (baseOrderData?.ordered_courses?.length ? baseOrderData.ordered_courses : null) ||
            (baseOrderData?.courses?.length ? baseOrderData.courses : null) ||
            [];

        return {
            ...(baseOrderData || {}),
            ...(existing || {}),
            ...incoming,
            ordered_courses: incomingCourses || fallbackCourses,
            user: incoming.user || existing?.user || baseOrderData?.user,
        };
    };

    const [invoiceData, setInvoiceData] = useState<any>(baseOrderData);
    const printed = useRef<any>(null);
    const [isPrinting, setIsPrinting] = useState(false);
    const { mutateAsync: fetchInvoice, isPending } = useGetInvoiceData();
    const accent = isDark ? c.primary.dark : c.primary.light;
    const invoiceRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: invoiceRef,
        documentTitle: () => invoiceTitle(printed.current, resolvedOrderId),
        pageStyle: `
      @page { size: A4; margin: 20mm; }
      body { background: #fff !important; }
    `,
    });

    // Auto-fetch invoice data in background on mount so it's ready before user clicks print
    useEffect(() => {
        if (resolvedOrderId) {
            fetchInvoice(String(resolvedOrderId))
                .then((res) => {
                    const data = res?.data || res;
                    if (data && typeof data === "object") {
                        setInvoiceData((prev: any) => mergeWithFallback(prev, data));
                    }
                })
                .catch((err) => {
                    console.error("Auto invoice prefetch error:", err);
                });
        }
    }, [resolvedOrderId]);

    const handlePrintClick = async () => {
        try {
            setIsPrinting(true);
            const idToFetch = String(resolvedOrderId || "").trim();

            let dataToPrint = invoiceData || baseOrderData;

            // Agar pehle se invoiceData nahi hai ya ordered_courses nahi hai to fetch karo
            const currentCourses =
                dataToPrint?.ordered_courses || dataToPrint?.courses || dataToPrint?.items;

            if ((!currentCourses || currentCourses.length === 0 || !dataToPrint?.invoice_no) && idToFetch) {
                try {
                    const res = await fetchInvoice(idToFetch);
                    const fetched = res?.data || res;
                    if (fetched && typeof fetched === "object") {
                        dataToPrint = mergeWithFallback(dataToPrint, fetched);
                        setInvoiceData(dataToPrint);
                    }
                } catch (fetchErr) {
                    console.warn("Invoice API fetch failed, checking fallback:", fetchErr);
                }
            }

            // Fallback agar API se nahi mila lekin baseOrderData hai
            if (!dataToPrint) {
                dataToPrint = baseOrderData;
                setInvoiceData(baseOrderData);
            }

            if (dataToPrint) {
                printed.current = dataToPrint;
                setTimeout(() => {
                    handlePrint();
                    setIsPrinting(false);
                }, 300);
            } else {
                setIsPrinting(false);
                alert("Invoice load nahi hua. Please try again.");
            }
        } catch (err) {
            console.error("Invoice print error:", err);
            setIsPrinting(false);
            alert("Invoice load nahi hua. Please try again.");
        }
    };

    return (
        <>
            <div style={{
                position: "absolute",
                left: "-9999px",
                top: 0,
                width: "720px",
                pointerEvents: "none",
            }}>
                <InvoiceTemplate ref={invoiceRef} data={invoiceData} />
            </div>

            <div className="done-box" style={styles.wrapper}>
                {/* Glow ring */}
                <div style={{ ...styles.glowRing, borderColor: accent }}>
                    <CheckCircle size={42} color={accent} strokeWidth={2.5} />
                </div>

                <h2 style={styles.title(isDark)}>Booking confirmed!</h2>
                <p style={styles.subtitle}>
                    Your payment is received and your service is booked.
                </p>

                {/* Order ID pill */}
                <div style={styles.pill(isDark)}>
                    Booking ID: <strong>#{resolvedOrderId || invoiceData?.orderId || invoiceData?.order_id || "—"}</strong>
                    {invoiceData?.invoice_no && <><br />Invoice No: <strong>{invoiceData.invoice_no}</strong></>}
                </div>

                <div className="done-buttons" style={styles.btnRow}>
                    <button
                        onClick={() => navigate({ to: /^\d+$/.test(String(resolvedOrderId)) ? `/booking/${resolvedOrderId}` : "/orders" })}
                        style={styles.btnPrimary(accent)}
                    >
                        <CalendarDays size={18} /> View my booking
                    </button>

                    <button
                        onClick={handlePrintClick}
                        disabled={isPrinting || isPending}
                        style={{
                            ...styles.btnOutline(accent, isDark),
                            opacity: isPrinting || isPending ? 0.7 : 1,
                            cursor: isPrinting || isPending ? "not-allowed" : "pointer"
                        }}
                    >
                        <Printer size={18} /> {isPrinting || isPending ? "Loading invoice..." : "Print bill"}
                    </button>
                </div>
            </div>
        </>
    );
};

const styles = {
    wrapper: {
        display: "flex",
        flexDirection: "column" as const,
        alignItems: "center",
        padding: "3rem 1.5rem",
        textAlign: "center" as const,
        animation: "fadeUp 0.5s ease-out both",
    },
    glowRing: {
        width: 88,
        height: 88,
        borderRadius: "50%",
        border: "2px solid",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "1.5rem",
        animation: "pop 0.6s cubic-bezier(0.34,1.56,0.64,1) both",
    },
    title: (isDark: boolean) => ({
        fontFamily: "'Syne', sans-serif",
        fontSize: "2.2rem",
        fontWeight: "800",
        color: isDark ? "#fff" : "#111",
        margin: "0 0 0.5rem",
    }),
    subtitle: {
        fontSize: 15,
        color: "#888",
        maxWidth: 340,
        lineHeight: 1.6,
        margin: "0 0 1.5rem",
    },
    pill: (isDark: boolean) => ({
        background: isDark ? "rgba(255,255,255,0.07)" : "#f5f5f3",
        border: "0.5px solid rgba(0,0,0,0.1)",
        borderRadius: 100,
        padding: "6px 16px",
        fontSize: 13,
        color: isDark ? "#ccc" : "#555",
        marginBottom: "2rem",
    }),
    btnRow: {
        display: "flex",
        gap: 12,
        flexWrap: "wrap" as const,
        justifyContent: "center",
    },
    btnPrimary: (accent: string) => ({
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        background: accent,
        color: "#fff",
        border: "none",
        borderRadius: 14,
        padding: "14px 28px",
        fontSize: 14,
        fontWeight: 600,
        cursor: "pointer",
    }),
    btnOutline: (accent: string, isDark: boolean) => ({
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        background: "transparent",
        color: isDark ? "#fff" : "#111",
        border: `1.5px solid ${accent}`,
        borderRadius: 14,
        padding: "14px 28px",
        fontSize: 14,
        fontWeight: 600,
        cursor: "pointer",
    }),
};

export default SuccessState;