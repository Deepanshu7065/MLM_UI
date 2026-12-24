import { useRef, useState } from 'react';
import { Printer, Loader } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { useGetInvoiceData } from '@/hooks/Payment.mutate';
import InvoiceTemplate, { invoiceTitle } from '../GlobalModal/PrintableInvoice';

// ─── Per-order print component ────────────────────────────────────────────────
export const PrintableOrder = ({ order, orderId, isDark, c }: { order?: any, orderId: string | number, isDark: boolean, c: any }) => {
    const invoiceRef = useRef<HTMLDivElement>(null);
    const printed = useRef<any>(order || null);
    const [invoiceData, setInvoiceData] = useState<any>(order || null);

    // ✅ mutation — sirf button click pe call hoga, automatic nahi
    const { mutateAsync: fetchInvoice, isPending } = useGetInvoiceData();

    const handlePrint = useReactToPrint({
        contentRef: invoiceRef,
        documentTitle: () => invoiceTitle(printed.current, orderId),
        pageStyle: `
            @page { size: A4; margin: 20mm; }
            body { background: #fff !important; }
        `,
    });

    const handlePrintClick = async () => {
        try {
            let fetchedData: any = null;
            try {
                const res = await fetchInvoice(String(orderId));
                fetchedData = res?.data || res;
            } catch (fetchErr) {
                console.warn("Invoice API fetch failed, fallback to order:", fetchErr);
            }

            // Ensure courses are never lost
            const courses =
                (Array.isArray(fetchedData?.ordered_courses) && fetchedData.ordered_courses.length > 0 ? fetchedData.ordered_courses : null) ||
                (Array.isArray(fetchedData?.courses) && fetchedData.courses.length > 0 ? fetchedData.courses : null) ||
                (Array.isArray(fetchedData?.items) && fetchedData.items.length > 0 ? fetchedData.items : null) ||
                (Array.isArray(order?.ordered_courses) && order.ordered_courses.length > 0 ? order.ordered_courses : null) ||
                (Array.isArray(order?.courses) && order.courses.length > 0 ? order.courses : null) ||
                (Array.isArray(order?.items) && order.items.length > 0 ? order.items : null) ||
                [];

            const merged = {
                ...(order || {}),
                ...(fetchedData && typeof fetchedData === 'object' ? fetchedData : {}),
                ordered_courses: courses,
                user: fetchedData?.user || order?.user,
            };

            printed.current = merged;
            setInvoiceData(merged);
            // Re-render ke baad print
            setTimeout(() => handlePrint(), 300);
        } catch (err) {
            console.error("Invoice fetch error:", err);
            if (order) {
                setInvoiceData(order);
                setTimeout(() => handlePrint(), 300);
            } else {
                alert("Invoice load nahi hua. Please try again.");
            }
        }
    };

    const accent = isDark ? c.primary.dark : c.primary.light;

    return (
        <>
            {/* Hidden invoice — sirf print ke liye */}
            <div style={{
                position: 'absolute',
                left: '-9999px',
                top: 0,
                width: '720px',
                pointerEvents: 'none',
            }}>
                <InvoiceTemplate ref={invoiceRef} data={invoiceData} />
            </div>

            <button
                onClick={handlePrintClick}
                disabled={isPending}
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    padding: '0.5rem 1rem',
                    borderRadius: '0.75rem',
                    border: `1.5px solid ${accent}`,
                    background: 'transparent',
                    color: accent,
                    cursor: isPending ? 'not-allowed' : 'pointer',
                    opacity: isPending ? 0.6 : 1,
                    transition: 'all 0.2s ease',
                }}
            >
                {isPending
                    ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> Loading...</>
                    : <><Printer size={14} /> Print Invoice</>
                }
            </button>
            <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
        </>
    );
};
