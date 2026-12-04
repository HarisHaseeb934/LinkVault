import { NavLink, useSearchParams } from "react-router-dom";
import { FaRegBookmark, FaTag, FaRegStar } from "react-icons/fa";
import { MdOutlineSettings } from "react-icons/md";
import Logo from "../components/Logo";
import { useQuery } from "@tanstack/react-query";
import { getStats } from "../api/axiosClient";

const STATS = {
  all: { label: "All Links", icon: <FaRegBookmark /> },
  favorites: { label: "Favourites", icon: <FaRegStar /> },
  untagged: { label: "Untagged", icon: <FaTag /> },
};

const Siderbar = () => {
  const {
    data: stats,
    isPending,
    error,
  } = useQuery({
    queryKey: ["user", "stats"],
    queryFn: () => getStats(),
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const co = stats?.data?.counts && Object.entries(stats?.data?.counts);

  const handleView = (view) => {
    if (view === "untagged") {
      return setSearchParams({ view });
    }
    console.log("Running");
    setSearchParams((prev) => {
      prev.set("view", view);
      return prev;
    });
  };

  const handleTags = (tag) => {
    if (searchParams.get("view") === "untagged") return;
    setSearchParams((prev) => {
      prev.set("tag", tag);
      return prev;
    });
  };

  return (
    <aside className="lg:w-60 bg-surface-container-low p-4 lg:min-h-screen flex flex-col justify-between">
      <div className="">
        <NavLink to={"/dashboard"}>
          <Logo fontSize={"text-lg"} imageSize={"w-10"} />
        </NavLink>
        <ul className="font-display flex flex-col gap-2 py-4">
          {co &&
            co?.map((stat, i) => {
              const { label, icon } = STATS[stat[0]];
              return (
                <li key={i}>
                  <button
                    onClick={() => handleView(stat[0])}
                    className="flex text-[13px] w-full justify-between hover:bg-surface-container text-on-background/70 hover:text-on-background p-2 rounded-sm"
                  >
                    <span className="flex items-center gap-2">
                      {icon}
                      {label}
                    </span>
                    <span className="font-mono text-xs text-on-background/50">
                      {stat[1]}
                    </span>
                  </button>
                </li>
              );
            })}
        </ul>

        <p className="text-on-background/70 p-1.5 text-[13px]">TAGS</p>
        <ul className="flex flex-wrap lg:flex-col mb-4">
          {stats?.data?.tags?.map((tag, index) => {
            return (
              <li key={index}>
                <button
                  onClick={() => handleTags(tag.tag)}
                  className="text-[12px] w-full flex justify-between hover:bg-surface-container text-on-background/70 hover:text-on-background p-2 rounded-sm"
                >
                  <span>#{tag.tag}</span>
                  <span className="font-mono text-xs text-on-background/50">
                    {tag.count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="text-[13px] border-t border-outline-variant py-2">
        <div className="flex p-2">
          <img src="fix" alt="" />
          <div className="flex flex-col text">
            <span className="text-on-background">Name</span>
            <span className="text-on-background/70">Email</span>
          </div>
        </div>
        <NavLink
          to={"/settings"}
          className={`flex gap-2 items-center hover:bg-surface-container text-on-background/70 hover:text-on-background p-1.5 rounded-sm`}
        >
          <MdOutlineSettings className="text-lg" />
          Settings
        </NavLink>
      </div>
    </aside>
  );
};

export default Siderbar;
