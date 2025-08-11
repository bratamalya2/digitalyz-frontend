"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";

export default function Home() {
  const [file, setFile] = useState(null);
  const [clientData, setClientData] = useState([]);
  const [workerData, setWorkerData] = useState([]);
  const [taskData, setTaskData] = useState([]);

  // Example sheet names (order matters: [client, worker, task])
  const sheetNames = ["Clients 1", "Worker 1", "Tasks 1"];

  // Parse CSV
  const parseCSV = (file, setStateFunction) => {
    Papa.parse(file, {
      header: true, // Treat first row as header
      skipEmptyLines: true,
      complete: (result) => {
        console.log("CSV Data:", result.data);
        setStateFunction(result.data);
      },
    });
  };

  // Parse XLSX
  const parseXLSX = (file, targetSheetNames) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      targetSheetNames.forEach((name, index) => {
        if (workbook.SheetNames.includes(name)) {
          const sheet = workbook.Sheets[name];
          const jsonData = XLSX.utils.sheet_to_json(sheet);

          if (index === 0) setClientData(jsonData);
          if (index === 1) setWorkerData(jsonData);
          if (index === 2) setTaskData(jsonData);
        } else {
          console.warn(`Sheet "${name}" not found in file`);
        }
      });
    };
    reader.readAsArrayBuffer(file);
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    if (!selectedFile) return;

    if (selectedFile) {
      const allowedExtensions = [".csv", ".xlsx"];
      const fileExtension = selectedFile.name
        .substring(selectedFile.name.lastIndexOf("."))
        .toLowerCase();

      if (!allowedExtensions.includes(fileExtension)) {
        alert("Only .csv or .xlsx files are allowed!");
        event.target.value = "";
        setFile(null);
        return;
      }

      if (fileExtension === ".csv") {
        parseCSV(selectedFile, setClientData); //modify this
      } else if (fileExtension === ".xlsx") {
        parseXLSX(selectedFile, sheetNames);
      }

      setFile(selectedFile);
    }
  };

  useEffect(() => {
    console.log(clientData);
  }, [clientData]);

  useEffect(() => {
    console.log(workerData);
  }, [workerData]);

  useEffect(() => {
    console.log(taskData);
  }, [taskData]);

  return (
    <div className="w-full h-full flex flex-col items-center">
      <label className="mt-[100px] max-w-[300px] flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md tracking-wide uppercase border border-blue-600 cursor-pointer hover:bg-blue-700 transition">
        <svg
          className="w-6 h-6 mr-2"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
        >
          <path d="M16.88 9.1A4 4 0 1013 5h-3V3H8v2H5a4 4 0 100 8h1v2h2v-2h3a4 4 0 003.88-3.9z" />
        </svg>
        <span>{file ? file.name : "Choose a file"}</span>
        <input type="file" className="hidden" onChange={handleFileChange} />
      </label>
    </div>
  );
}
