export const metadata = {
  title: 'MineralPulse AI | Chinese & Francophone Critical Mineral Intelligence',
  description: 'Real-time supply chain disruption alerts translated from primary MOFCOM and DRC ARECOMS notices.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#0b0f19', color: '#f1f5f9' }}>
        {children}
      </body>
    </html>
  );
}
