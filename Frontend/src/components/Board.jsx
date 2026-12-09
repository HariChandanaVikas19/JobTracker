import { useState, useEffect } from "react";
import SearchBar from "./SearchBar.jsx"
import { useDebounce } from "../Hooks/useDebounce";
import BaseURL from "../Axios/AxiosInstance.jsx";

const Board = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const fetchApplications = async () => {
      const res = await BaseURL.get("/applications", {
        params: { search: debouncedSearch },
      });
      setApplications(res.data.applications ?? res.data);
    };
    fetchApplications();
  }, [debouncedSearch]);

  return (
    <div className="p-4">
      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} />
      </div>

      {/* your existing Applied / Interview / Offer / Rejected columns */}
    </div>
  );
};
export default Board;