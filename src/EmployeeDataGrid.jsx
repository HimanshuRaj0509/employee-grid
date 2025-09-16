import React, { useMemo, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";

export default function EmployeeDataGridTailwindWithFilters() {
  const [staffList, setStaffList] = useState([
    { id: 1, name: "Rajesh Kumar", position: "Software Engineer", department: "Engineering" },
    { id: 2, name: "Priya Sharma", position: "Product Manager", department: "Product" },
    { id: 3, name: "Amit Patel", position: "UX Designer", department: "Design" },
    { id: 4, name: "Sneha Gupta", position: "Data Analyst", department: "Analytics" }
  ]);

  const [selectedIds, setSelectedIds] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [draftEmployee, setDraftEmployee] = useState({ name: "", position: "", department: "" });
  const [formErrors, setFormErrors] = useState({});

  const [searchFilters, setSearchFilters] = useState({
    name: "",
    position: "",
    department: ""
  });

  const handleFilterInput = (key, val) => {
    setSearchFilters(old => ({ ...old, [key]: val }));
  };

  const resetAll = () => {
    setSearchFilters({ name: "", position: "", department: "" });
    setSelectedIds([]);
  };

  const checkDraft = () => {
    const errs = {};
    if (!draftEmployee.name.trim()) errs.name = "Name required";
    if (!draftEmployee.position.trim()) errs.position = "Position required";
    if (!draftEmployee.department.trim()) errs.department = "Department required";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const addEmployee = () => {
    if (!checkDraft()) return;

    let biggestId = 0;
    staffList.forEach(emp => {
      if (Number(emp.id) > biggestId) biggestId = Number(emp.id);
    });
    const newId = biggestId + 1;

    const person = {
      id: newId,
      name: draftEmployee.name.trim(),
      position: draftEmployee.position.trim(),
      department: draftEmployee.department.trim()
    };

    setStaffList(prev => [...prev, person]);
    setDraftEmployee({ name: "", position: "", department: "" });
    setFormErrors({});
    setShowForm(false);
  };

  const deleteSelected = () => {
    if (!selectedIds.length) return;
    setStaffList(prev => prev.filter(emp => !selectedIds.includes(emp.id)));
    setSelectedIds([]);
  };

  const deleteRow = (id) => {
    setStaffList(prev => prev.filter(emp => emp.id !== id));
    setSelectedIds(old => old.filter(x => x !== id));
  };

  const filteredRows = useMemo(() => {
    const lc = (val) => (val ? String(val).toLowerCase() : "");
    return staffList.filter(emp => {
      if (searchFilters.name && !lc(emp.name).includes(searchFilters.name.toLowerCase())) return false;
      if (searchFilters.position && !lc(emp.position).includes(searchFilters.position.toLowerCase())) return false;
      if (searchFilters.department && !lc(emp.department).includes(searchFilters.department.toLowerCase())) return false;
      return true;
    });
  }, [staffList, searchFilters]);

  const gridCols = [
    { field: "id", headerName: "ID", width: 80 },
    { field: "name", headerName: "Name", flex: 1, minWidth: 140 },
    { field: "position", headerName: "Position", flex: 1, minWidth: 140 },
    { field: "department", headerName: "Department", flex: 1, minWidth: 130 },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <button
          onClick={() => deleteRow(params.row.id)}
          className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
        >
          Delete
        </button>
      )
    }
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Employee Data Grid</h1>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 shadow-sm"
          >
            + Add Employee
          </button>
          <button
            onClick={deleteSelected}
            disabled={!selectedIds.length}
            className={`px-4 py-2 rounded ${selectedIds.length ? "bg-red-600 hover:bg-red-700 text-white" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`}
          >
            Delete Selected ({selectedIds.length})
          </button>
          <button
            onClick={resetAll}
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Reset All
          </button>
        </div>
      </div>

      <div className="bg-white border rounded p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            value={searchFilters.name}
            onChange={(e) => handleFilterInput("name", e.target.value)}
            placeholder="Filter name..."
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            value={searchFilters.position}
            onChange={(e) => handleFilterInput("position", e.target.value)}
            placeholder="Filter position..."
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            value={searchFilters.department}
            onChange={(e) => handleFilterInput("department", e.target.value)}
            placeholder="Filter department..."
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="w-full h-[520px] bg-white rounded shadow">
        <DataGrid
          rows={filteredRows}
          columns={gridCols}
          checkboxSelection
          onSelectionModelChange={(newSel) => setSelectedIds(newSel)}
          selectionModel={selectedIds}
          disableSelectionOnClick
          initialState={{
            pagination: { paginationModel: { pageSize: 6, page: 0 } }
          }}
          pageSizeOptions={[6, 12, 24]}
          sx={{ border: 0 }}
        />
      </div>

      <div className="flex justify-between items-center mt-3 text-sm text-gray-600">
        <div>
          Showing <strong>{filteredRows.length}</strong> of <strong>{staffList.length}</strong> employees{" "}
          {Object.values(searchFilters).some(Boolean) && (
            <span className="text-blue-600 ml-2">(filtered)</span>
          )}
        </div>
        <div className="text-right text-xs">Tip: use column headers to sort</div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-5">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold">Add Employee</h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setFormErrors({});
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-700">Name</label>
                <input
                  value={draftEmployee.name}
                  onChange={(e) => setDraftEmployee(prev => ({ ...prev, name: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded ${formErrors.name ? "border-red-400" : ""}`}
                />
                {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
              </div>

              <div>
                <label className="block text-sm text-gray-700">Position</label>
                <input
                  value={draftEmployee.position}
                  onChange={(e) => setDraftEmployee(prev => ({ ...prev, position: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded ${formErrors.position ? "border-red-400" : ""}`}
                />
                {formErrors.position && <p className="text-xs text-red-500 mt-1">{formErrors.position}</p>}
              </div>

              <div>
                <label className="block text-sm text-gray-700">Department</label>
                <input
                  value={draftEmployee.department}
                  onChange={(e) => setDraftEmployee(prev => ({ ...prev, department: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded ${formErrors.department ? "border-red-400" : ""}`}
                />
                {formErrors.department && <p className="text-xs text-red-500 mt-1">{formErrors.department}</p>}
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => {
                  setShowForm(false);
                  setFormErrors({});
                }}
                className="px-3 py-2 rounded border"
              >
                Cancel
              </button>
              <button
                onClick={addEmployee}
                className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
