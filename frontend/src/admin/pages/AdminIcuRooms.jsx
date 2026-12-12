import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import { formatMoney } from "../utils/formatters";

/* 5.12 ICU Rooms Management */
function validateIcuRoomFields({
  room_num,
  floor,
  capacity,
  price_per_day,
  minCapacity = 1,
  checkRoomNum = true,
  checkFloor = true,
  checkCapacity = true,
  checkPrice = true,
}) {
  const validatePositiveInt = (val, label, minVal = 1) => {
    const str = String(val ?? "").trim();
    if (str === "") return `${label} is required`;
    const num = Number(str);
    if (Number.isNaN(num)) return `${label} must be a number`;
    if (!Number.isInteger(num)) return `${label} must be an integer`;
    if (num <= 0) return `${label} must be greater than 0`;
    if (num < minVal)
      return `${label} cannot be less than occupied beds (${minVal})`;
    if (num > 2147483647) return `${label} exceeds the allowed limit`;
    return "";
  };

  if (checkRoomNum) {
    const err = validatePositiveInt(room_num, "Room number");
    if (err) return err;
  }
  if (checkFloor) {
    const err = validatePositiveInt(floor, "Floor");
    if (err) return err;
  }
  if (checkCapacity) {
    const err = validatePositiveInt(capacity, "Capacity", minCapacity);
    if (err) return err;
  }
  if (checkPrice) {
    const str = String(price_per_day ?? "").trim();
    if (str === "") return "Daily price is required";
    const num = Number(str);
    if (Number.isNaN(num)) return "Daily price must be a number";
    if (num < 0) return "Daily price cannot be negative";
    if (num > 99999999.99) return "Daily price exceeds the allowed limit";
    if (!/^\d+(\.\d{1,2})?$/.test(str)) {
      return "Daily price must have at most two decimal places";
    }
  }
  return "";
}

export default function AdminIcuRooms() {
  const { authFetch } = useAuth();

  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [roomsError, setRoomsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [createData, setCreateData] = useState({
    room_num: "",
    floor: "",
    capacity: "",
    price_per_day: "",
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [roomSearch, setRoomSearch] = useState("");
  const [floorFilter, setFloorFilter] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const [editData, setEditData] = useState({
    room_num: "",
    floor: "",
    capacity: "",
    price_per_day: "",
  });
  const [initialEditData, setInitialEditData] = useState(null);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchRooms = async () => {
    try {
      setLoadingRooms(true);
      setRoomsError("");
      const response = await authFetch("/api/admin/icu-rooms");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load ICU rooms");
      }
      setRooms(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setRoomsError(err.message || "Failed to load ICU rooms");
    } finally {
      setLoadingRooms(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/icu-rooms");
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to load ICU rooms");
        }
        if (active) {
          setRooms(Array.isArray(result.data) ? result.data : []);
          setRoomsError("");
        }
      } catch (err) {
        if (active) {
          setRoomsError(err.message || "Failed to load ICU rooms");
        }
      } finally {
        if (active) {
          setLoadingRooms(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const handleCreateRoom = async (event) => {
    event.preventDefault();
    if (creating) return;

    setCreateError("");
    setSuccessMessage("");

    const validationError = validateIcuRoomFields(createData);
    if (validationError) {
      setCreateError(validationError);
      return;
    }

    const payload = {
      room_num: Number(String(createData.room_num).trim()),
      floor: Number(String(createData.floor).trim()),
      capacity: Number(String(createData.capacity).trim()),
      price_per_day: Number(String(createData.price_per_day).trim()),
    };

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/icu-rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create ICU room");
      }

      setCreateData({
        room_num: "",
        floor: "",
        capacity: "",
        price_per_day: "",
      });
      setSuccessMessage(result.message || "ICU room created successfully");
      await fetchRooms();
    } catch (err) {
      setCreateError(err.message || "Failed to create ICU room");
    } finally {
      setCreating(false);
    }
  };

  const closeRoomModal = () => {
    setModalMode(null);
    setSelectedRoom(null);
    setInitialEditData(null);
    setEditError("");
    setDeleteError("");
  };

  const openNursesModal = (room) => {
    setSelectedRoom(room);
    setModalMode("nurses");
  };

  const openEditModal = (room) => {
    const initial = {
      room_num: String(room.room_num),
      floor: String(room.floor),
      capacity: String(room.capacity),
      price_per_day: String(room.price_per_day),
    };
    setSelectedRoom(room);
    setInitialEditData(initial);
    setEditData(initial);
    setEditError("");
    setModalMode("edit");
  };

  const buildRoomPatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};

    const numStr = String(editData.room_num ?? "").trim();
    if (numStr === "" || Number(numStr) !== Number(initialEditData.room_num)) {
      payload.room_num = numStr === "" ? "" : Number(numStr);
    }

    const floorStr = String(editData.floor ?? "").trim();
    if (floorStr === "" || Number(floorStr) !== Number(initialEditData.floor)) {
      payload.floor = floorStr === "" ? "" : Number(floorStr);
    }

    const capStr = String(editData.capacity ?? "").trim();
    if (capStr === "" || Number(capStr) !== Number(initialEditData.capacity)) {
      payload.capacity = capStr === "" ? "" : Number(capStr);
    }

    const priceStr = String(editData.price_per_day ?? "").trim();
    if (
      priceStr === "" ||
      Number(priceStr) !== Number(initialEditData.price_per_day)
    ) {
      payload.price_per_day = priceStr === "" ? "" : Number(priceStr);
    }

    return payload;
  };

  const editPayload = buildRoomPatchPayload();
  const hasEditChanges = Object.keys(editPayload).length > 0;
  const isPriceChangingOnOccupied =
    selectedRoom !== null &&
    selectedRoom.busy_beds > 0 &&
    "price_per_day" in editPayload;

  const handleUpdateRoom = async (event) => {
    event.preventDefault();
    if (!selectedRoom || !hasEditChanges || savingEdit) return;

    setEditError("");
    setSuccessMessage("");

    const minCap = Math.max(1, selectedRoom.busy_beds);
    const validationError = validateIcuRoomFields({
      ...editData,
      minCapacity: minCap,
      checkRoomNum: "room_num" in editPayload,
      checkFloor: "floor" in editPayload,
      checkCapacity: "capacity" in editPayload,
      checkPrice: "price_per_day" in editPayload,
    });
    if (validationError) {
      setEditError(validationError);
      return;
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/icu-rooms/${selectedRoom.room_id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editPayload),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404 || response.status === 409) {
          await fetchRooms();
        }
        throw new Error(result.message || "Failed to update ICU room");
      }

      setSuccessMessage(result.message || "ICU room updated successfully");
      closeRoomModal();
      await fetchRooms();
    } catch (err) {
      setEditError(err.message || "Failed to update ICU room");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (room) => {
    setSelectedRoom(room);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleDeleteRoom = async () => {
    if (!selectedRoom || deleting) return;
    setDeleteError("");
    setSuccessMessage("");

    try {
      setDeleting(true);
      const response = await authFetch(
        `/api/admin/icu-rooms/${selectedRoom.room_id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404 || response.status === 409) {
          await fetchRooms();
        }
        throw new Error(result.message || "Failed to delete ICU room");
      }

      setSuccessMessage(result.message || "ICU room deleted successfully");
      closeRoomModal();
      await fetchRooms();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete ICU room");
    } finally {
      setDeleting(false);
    }
  };

  const uniqueFloors = [...new Set(rooms.map((r) => r.floor))].sort(
    (a, b) => a - b,
  );

  const filteredRooms = rooms.filter((room) => {
    const query = roomSearch.trim();
    if (query) {
      const roomMatch = String(room.room_num).includes(query);
      const floorMatch = String(room.floor).includes(query);
      if (!roomMatch && !floorMatch) return false;
    }
    if (floorFilter && String(room.floor) !== floorFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="admin-page">
      <PageHeader
        title="ICU Rooms Management"
        subtitle="Manage ICU rooms, bed capacity, daily pricing, and assigned nurses"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* 1. Add ICU Room */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Add ICU Room</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}

        <form className="admin-form-grid" onSubmit={handleCreateRoom}>
          <div className="admin-field">
            <label className="admin-label">Room Number *</label>
            <input
              className="admin-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              placeholder="e.g. 301"
              value={createData.room_num}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  room_num: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Floor *</label>
            <input
              className="admin-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              placeholder="e.g. 3"
              value={createData.floor}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({ ...prev, floor: e.target.value }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Capacity *</label>
            <input
              className="admin-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              placeholder="e.g. 5"
              value={createData.capacity}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  capacity: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Price per Day (EGP) *</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={99999999.99}
              step={0.01}
              placeholder="0.00"
              value={createData.price_per_day}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  price_per_day: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating}
            >
              {creating ? "Creating..." : "Add Room"}
            </button>
          </div>
        </form>
      </section>

      {/* 2. All ICU Rooms */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">All ICU Rooms</h2>
        </div>

        {roomsError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {roomsError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchRooms}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Room or Floor</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by room number or floor"
              value={roomSearch}
              onChange={(e) => setRoomSearch(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Floor</label>
            <select
              className="admin-select"
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
            >
              <option value="">All Floors</option>
              {uniqueFloors.map((f) => (
                <option key={f} value={String(f)}>
                  Floor {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadingRooms ? (
          <div className="admin-note">Loading ICU rooms...</div>
        ) : filteredRooms.length === 0 ? (
          <div className="admin-note">
            {roomSearch.trim() || floorFilter
              ? "No ICU rooms match your search or filters."
              : "No ICU rooms found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Room Number</th>
                  <th>Floor</th>
                  <th>Capacity</th>
                  <th>Available Beds</th>
                  <th>Price / Day</th>
                  <th>Nurse Count</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRooms.map((room) => {
                  const canDelete = room.busy_beds === 0;
                  return (
                    <tr key={room.room_id}>
                      <td>{room.room_num}</td>
                      <td>{room.floor}</td>
                      <td>{room.capacity}</td>
                      <td>{room.available_beds}</td>
                      <td>
                        {formatMoney(room.price_per_day) !== null
                          ? `${formatMoney(room.price_per_day)} EGP`
                          : "—"}
                      </td>
                      <td>{room.nurses_count}</td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary admin-btn--sm"
                            onClick={() => openNursesModal(room)}
                          >
                            View Nurses
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--primary admin-btn--sm"
                            onClick={() => openEditModal(room)}
                          >
                            Update Info
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger admin-btn--sm"
                            disabled={!canDelete}
                            title={
                              canDelete
                                ? "Delete ICU room"
                                : "This ICU room cannot be deleted while it has occupied beds."
                            }
                            onClick={() => openDeleteModal(room)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* View Nurses Modal */}
      <Modal
        open={modalMode === "nurses"}
        title={`Assigned Nurses — Room ${selectedRoom?.room_num ?? ""}, Floor ${selectedRoom?.floor ?? ""}`}
        onClose={closeRoomModal}
      >
        <div className="admin-form-stack">
          {!selectedRoom?.nurses || selectedRoom.nurses.length === 0 ? (
            <div className="admin-note">No nurses assigned to this room.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nurse Name</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedRoom.nurses.map((nurse) => (
                    <tr key={nurse.nurse_id}>
                      <td>{nurse.fullname}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeRoomModal}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Update ICU Room Modal */}
      <Modal
        open={modalMode === "edit"}
        title="Update ICU Room Info"
        onClose={closeRoomModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateRoom}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Occupied Beds</span>
              <strong>{selectedRoom?.busy_beds ?? 0}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Available Beds</span>
              <strong>{selectedRoom?.available_beds ?? 0}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Minimum Capacity</span>
              <strong>{Math.max(1, selectedRoom?.busy_beds ?? 0)}</strong>
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">Room Number</label>
            <input
              className="admin-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              value={editData.room_num}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({
                  ...prev,
                  room_num: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Floor</label>
            <input
              className="admin-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              value={editData.floor}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({ ...prev, floor: e.target.value }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Capacity</label>
            <input
              className="admin-input"
              type="number"
              min={Math.max(1, selectedRoom?.busy_beds ?? 0)}
              max={2147483647}
              step={1}
              value={editData.capacity}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({
                  ...prev,
                  capacity: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Price per Day (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={99999999.99}
              step={0.01}
              value={editData.price_per_day}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({
                  ...prev,
                  price_per_day: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          {isPriceChangingOnOccupied && (
            <div className="admin-note">
              This room currently has admitted patients. Changing the daily
              price may affect their final admission charges.
            </div>
          )}

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || !hasEditChanges}
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeRoomModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete ICU Room Modal */}
      <Modal
        open={modalMode === "delete"}
        title="Delete ICU Room"
        onClose={closeRoomModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Room Number</span>
              <strong>{selectedRoom?.room_num}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Floor</span>
              <strong>{selectedRoom?.floor}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Capacity</span>
              <strong>{selectedRoom?.capacity} beds</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Occupied Beds</span>
              <strong>{selectedRoom?.busy_beds} beds</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Assigned Nurses</span>
              <strong>{selectedRoom?.nurses_count ?? 0}</strong>
            </div>
          </div>

          {selectedRoom?.nurses_count > 0 && (
            <div className="admin-note">
              The following nurses will become unassigned (their accounts will
              not be deleted):{" "}
              <strong>
                {selectedRoom.nurses.map((n) => n.fullname).join(", ")}
              </strong>
            </div>
          )}

          <div className="admin-note">
            Are you sure you want to permanently delete this ICU room?
            Historical admissions, if any, will no longer be linked to this
            room. This action cannot be undone.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeleteRoom}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeRoomModal}
              disabled={deleting}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
