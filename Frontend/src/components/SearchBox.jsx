import { IoIosSearch } from "react-icons/io";
import useDebouncer from "../customHooks/useDebouncer";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const SearchBox = () => {
  const [search, setSearch] = useState("");
  const debounce = useDebouncer(search.trim());
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    setSearchParams((prev) => {
      prev.set("q", debounce);
      return prev;
    });
  }, [debounce]);
  return (
    <form className="max-w-xl flex flex-1 border border-outline-variant items-center pl-2 rounded-sm focus-within:border-primary font-display">
      <IoIosSearch className="text-on-background/70" />
      <input
        type="text"
        value={search}
        className="outline-none w-full text-sm p-2 placeholder:text-on-background/50 text-on-background"
        placeholder="Search links by title, URL, or note..."
        onChange={(e) => setSearch(e.target.value)}
      />
    </form>
  );
};

export default SearchBox;
