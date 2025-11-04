"use client";

const testResults = [
  { date: "2024-06-01", url: "#" },
  { date: "2024-05-15", url: "#" },
  { date: "2024-04-20", url: "#" },
  { date: "2024-03-10", url: "#" },
];

export default function LabTestResultsPage() {
  return (
    <div className="p-8">
      <div className="rounded-full bg-blue-200 px-6 py-2 w-fit font-bold text-blue-900 text-lg mb-4">Test Results</div>
      <div className="bg-white rounded-2xl shadow p-4">
        {testResults.map((t, idx) => (
          <div key={idx} className="border-b last:border-b-0 py-4">
            <div className="font-semibold">Test Results DATE</div>
            <a href={t.url} className="text-blue-600 hover:underline text-sm">Download Results HERE</a>
          </div>
        ))}
      </div>
    </div>
  );
} 