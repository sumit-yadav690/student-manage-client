import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';


const ReceiptForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    course: "",
    session: "",
    courseFee: "",
    date: "",
    firstPaid: "",
    secondPaid: "",
    thirdPaid: "",
    fourthPaid: ""
  });

  const [savedReceipts, setSavedReceipts] = useState([]);
  const [editable, setEditable] = useState({});
  const [editBuffer, setEditBuffer] = useState({});
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/api/payment/all")
      .then((res) => res.json())
      .then((data) => setSavedReceipts(data))
      .catch((err) => console.error("Error fetching receipts:", err));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.name || !formData.fatherName || !formData.course || !formData.session || !formData.courseFee || !formData.date || !formData.firstPaid) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const res = await fetch("http://localhost:8000/api/payment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const result = await res.json();

      if (result.status === 0) {
        alert("Receipt saved successfully");
        setSavedReceipts([result.payment, ...savedReceipts]);
        setFormData({
          name: "", fatherName: "", course: "", session: "",
          courseFee: "", date: "", firstPaid: "", secondPaid: "", thirdPaid: "", fourthPaid: ""
        });
        setEditable({});
        setEditBuffer({});
      } else {
        alert("Backend error: " + result.message);
      }
    } catch (err) {
      console.error("Server error:", err);
      alert("❌ Server error while saving receipt.");
    }
  };

  const handleEditClick = (index, field, currentValue) => {
    setEditable({ ...editable, [`${index}-${field}`]: true });
    setEditBuffer({ ...editBuffer, [`${index}-${field}`]: currentValue });
  };

  const handleEditBufferChange = (e, index, field) => {
    setEditBuffer({ ...editBuffer, [`${index}-${field}`]: e.target.value });
  };

  const handleEditConfirm = async (index, field) => {
    const updatedReceipts = [...savedReceipts];
    const updatedValue = editBuffer[`${index}-${field}`];

    try {
      const id = updatedReceipts[index]._id;
      const res = await fetch(`http://localhost:8000/api/payment/update/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field, value: updatedValue })
      });

      const result = await res.json();

      if (result.status === 0) {
        updatedReceipts[index][field] = updatedValue;
        setSavedReceipts(updatedReceipts);
        setEditable({ ...editable, [`${index}-${field}`]: false });
        setEditBuffer({ ...editBuffer, [`${index}-${field}`]: "" });
      } else {
        alert("Failed to update in DB");
      }
    } catch (err) {
      console.error("Update error:", err);
      alert("Server error while updating paid amount");
    }
  };

  const convertNumberToWords = (amount) => {
    const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
    const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const c = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    let num = parseInt(amount);
    if (isNaN(num)) return "Zero";

    if (num < 10) return a[num];
    if (num < 20) return c[num - 10];
    if (num < 100) return `${b[Math.floor(num / 10)]} ${a[num % 10]}`;
    if (num < 1000) return `${a[Math.floor(num / 100)]} Hundred ${convertNumberToWords(num % 100)}`;
    if (num < 100000) return `${convertNumberToWords(Math.floor(num / 1000))} Thousand ${convertNumberToWords(num % 1000)}`;
    return num.toString();
  };

  const handleDownload = (receipt) => {
    const doc = new jsPDF();

    doc.setFontSize(14);
    doc.text("CAREER VILLA", 80, 20);
    doc.setFontSize(10);
    doc.text("Approved by ISO 9001:2015", 75, 26);

    doc.text(`Receipt No:2025/1112/${receipt._id?.slice(-4)}     Reg No:`, 10, 36);
    doc.text(`Name: ${receipt.name}`, 10, 46);
    doc.text(`Date: ${new Date().toLocaleString()}`, 130, 46);
    doc.text(`Father’s Name: ${receipt.fatherName}`, 10, 56);
    doc.text(`Class/Course: ${receipt.course}`, 130, 56);
    doc.text(`Mother’s Name:`, 10, 66);
    doc.text(`Session: ${receipt.session}`, 130, 66);

    doc.text("Sr.No.  Particulars                       Payment", 10, 80);
    doc.text("1      New Admission/Registration Fee       " + (receipt.firstPaid || "0"), 10, 90);
    doc.text(`Course Fee: ${receipt.courseFee}     Paid Amount: ${receipt.firstPaid}`, 10, 100);
    doc.text(`Amount in Words: ${convertNumberToWords(receipt.firstPaid)} Only`, 10, 110);

    doc.text("Thanks for depositing fee", 10, 120);
    doc.text(`On dt-${new Date().toLocaleDateString()}`, 10, 130);

    doc.text("Student/Guardian Signature", 10, 150);
    doc.text("Auth. Signature", 150, 150);

    doc.text("Note: Fee once paid is not refundable.", 10, 170);

    doc.save(`${receipt.name}_receipt.pdf`);
  };

  const filteredReceipts = savedReceipts.filter((receipt) =>
    Object.values(receipt).some((value) =>
      value?.toLowerCase?.().includes(search.toLowerCase())
    )
  );

  return (
    <>
      <div className="text-center py-6 text-white text-3xl font-bold header shadow-md relative">
        <button
          onClick={() => window.history.back()}
          className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white text-black px-3 py-1 border border-gray-300 rounded flex items-center gap-1"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        Receipt Generator
      </div>
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-7xl mx-auto items-start">
          <div className="bg-white shadow-lg p-6 rounded-xl border border-gray-200 h-fit lg:sticky top-6">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Add New Receipt</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input name="name" placeholder="Name" value={formData.name} onChange={handleChange} className="border p-2 rounded" />
              <input name="fatherName" placeholder="Father's Name" value={formData.fatherName} onChange={handleChange} className="border p-2 rounded" />
              <input name="course" placeholder="Course (e.g. B.Pharm)" value={formData.course} onChange={handleChange} className="border p-2 rounded" />
              <input name="session" placeholder="Session (e.g. 2024)" value={formData.session} onChange={handleChange} className="border p-2 rounded" />
              <input name="courseFee" placeholder="Course Fee" value={formData.courseFee} onChange={handleChange} className="border p-2 rounded" />
              <input type="date" name="date" value={formData.date} onChange={handleChange} className="border p-2 rounded" />
              <input name="firstPaid" placeholder="First Paid Amount" value={formData.firstPaid} onChange={handleChange} className="border p-2 rounded" />
            </div>

            <div className="text-center mt-6">
              <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded shadow">
                Save Receipt
              </button>
            </div>
          </div>

          <div className="max-h-[80vh] overflow-y-auto pr-2">
            <input
              type="text"
              placeholder="Search student by any detail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border px-4 py-2 mb-4 w-full rounded"
            />

            <div className="space-y-4">
              {filteredReceipts.map((r, i) => (
                <div key={i} className="bg-white border border-gray-200 p-4 rounded-lg shadow relative">
                  <button
                    onClick={() => handleDownload(r)}
                    className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg"
                    title="Download Receipt"
                  >
                    📥
                  </button>
                  <p><strong>Name:</strong> {r.name}</p>
                  <p><strong>Father's Name:</strong> {r.fatherName}</p>
                  <p><strong>Course:</strong> {r.course}</p>
                  <p><strong>Session:</strong> {r.session}</p>
                  <p><strong>Course Fee:</strong> ₹ {r.courseFee}</p>
                  <p><strong>Date:</strong> {r.date}</p>
                  <p><strong>First Paid:</strong> ₹ {r.firstPaid}</p>
                  {["secondPaid", "thirdPaid", "fourthPaid"].map((field) => (
                    <p key={field}>
                      <strong>{field.replace("Paid", " Paid")}:</strong>{" "}
                      {editable[`${i}-${field}`] ? (
                        <span className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editBuffer[`${i}-${field}`] || ""}
                            onChange={(e) => handleEditBufferChange(e, i, field)}
                            className="border-b border-blue-500 outline-none px-2 py-1 rounded"
                            autoFocus
                          />
                          <button
                            className="text-sm bg-green-600 text-white px-2 py-1 rounded"
                            onClick={() => handleEditConfirm(i, field)}
                          >
                            OK
                          </button>
                        </span>
                      ) : (
                        <span
                          className="cursor-pointer text-blue-600"
                          onClick={() => handleEditClick(i, field, r[field])}
                        >
                          {r[field] ? `₹ ${r[field]}` : "Click to enter"}
                        </span>
                      )}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReceiptForm;

