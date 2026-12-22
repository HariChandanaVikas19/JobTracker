// import { useState, useEffect } from "react";
// import SearchBar from "./SearchBar.jsx"
// import { useDebounce } from "../Hooks/useDebounce";
// import BaseURL from "../Axios/AxiosInstance.jsx";

// const Board = () => {
//   const [search, setSearch] = useState("");
//   const debouncedSearch = useDebounce(search, 400);
//   const [applications, setApplications] = useState([]);

//   useEffect(() => {
//     const fetchApplications = async () => {
//       const res = await BaseURL.get("/applications", {
//         params: { search: debouncedSearch },
//       });
//       setApplications(res.data.applications ?? res.data);
//     };
//     fetchApplications();
//   }, [debouncedSearch]);

//   return (
//     <div className="p-4">
//       <div className="mb-4">
//         <SearchBar value={search} onChange={setSearch} />
//       </div>

//       {/* your existing Applied / Interview / Offer / Rejected columns */}
//     </div>
//   );
// };
// export default Board;
import { useDispatch, useSelector } from "react-redux";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { moveLocal, updateStatus } from "../features/auth/applicationSlice";

const COLUMNS = ["Applied", "Interview", "Offer", "Rejected"];

const COLUMN_STYLES = {
  Applied: "border-blue-400",
  Interview: "border-yellow-400",
  Offer: "border-green-400",
  Rejected: "border-red-400",
};

export default function Board() {
  const dispatch = useDispatch();
  const { items, error } = useSelector((state) => state.applications);

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    const newStatus = destination.droppableId;
    const card = items.find((a) => a._id === draggableId);
    if (!card) return;

    dispatch(moveLocal({ id: draggableId, status: newStatus }));
    dispatch(
      updateStatus({
        id: draggableId,
        status: newStatus,
        prevStatus: card.status,
      }),
    );
  };
  return (
    <div className="app-page p-4">
      {error && (
        <div className="mb-4 rounded bg-red-100 px-4 py-2 text-red-700">
          {error}
        </div>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((column) => {
            const columnItems = items.filter((a) => a.status === column);

            return (
              <Droppable droppableId={column} key={column}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`board-column min-h-[250px] rounded-lg border-t-4 p-3 transition-colors ${
                      COLUMN_STYLES[column]
                    } ${snapshot.isDraggingOver ? "bg-blue-50" : "bg-gray-100"}`}
                  >
                    <h3 className="mb-3 flex items-center justify-between font-semibold">
                      {column}
                      <span className="rounded-full bg-white px-2 text-sm text-gray-600">
                        {columnItems.length}
                      </span>
                    </h3>

                    {columnItems.map((app, index) => (
                      <Draggable
                        draggableId={String(app._id)}
                        index={index}
                        key={app._id}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`board-card mb-2 rounded-md bg-white p-3 shadow-sm ${
                              snapshot.isDragging
                                ? "shadow-lg ring-2 ring-blue-300"
                                : ""
                            }`}
                          >
                            {/* put your existing card content here */}
                            <p className="font-medium">{app.company}</p>
                            <p className="text-sm text-gray-500">{app.role}</p>
                          </div>
                        )}
                      </Draggable>
                    ))}

                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}
