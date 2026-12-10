import { NavLink } from "react-router-dom";
import { FaRegBookmark, FaTag, FaRegStar } from "react-icons/fa";
import { MdOutlineSettings } from "react-icons/md";
import Logo from "../components/Logo";
import { useQuery } from "@tanstack/react-query";
import { getStats } from "../api/axiosClient";
import useUser from "../customHooks/useUser";
import SideBarButtons from "../components/SideBarButtons";
import { useEffect, useState } from "react";

const STATS = {
  all: { label: "All Links", icon: <FaRegBookmark /> },
  favorites: { label: "Favourites", icon: <FaRegStar /> },
  untagged: { label: "Untagged", icon: <FaTag /> },
};

const Siderbar = () => {
  const [profileImage, setProfileImage] = useState('');
  const {
    data: stats,
    isPending,
    error,
  } = useQuery({
    queryKey: ["user", "stats"],
    queryFn: () => getStats(),
  });

  const { data: user } = useUser();

  useEffect(() => {
    setProfileImage(user?.data?.avatarUrl);
    console.log("running")
  }, [user]);
  console.log(user?.data?.avatarUrl)
  return (
    <aside className=" bg-surface-container-low p-4 lg:min-h-screen flex flex-col justify-between">
      <div className="">
        <NavLink to={"/dashboard"}>
          <Logo fontSize={"text-lg"} imageSize={"w-10"} />
        </NavLink>
        <ul className="font-display flex flex-col gap-2 py-4">
          <SideBarButtons
            icon={STATS.all.icon}
            label={STATS.all.label}
            stat={stats?.data?.counts?.all}
            value={"all"}
          />
          <SideBarButtons
            icon={STATS.favorites.icon}
            label={STATS.favorites.label}
            stat={stats?.data?.counts?.favorites}
            value={"favorites"}
          />
          <SideBarButtons
            icon={STATS.untagged.icon}
            label={STATS.untagged.label}
            stat={stats?.data?.counts?.untagged}
            value={"untagged"}
          />
        </ul>

        <p className="text-on-background/70 p-1.5 text-[13px]">TAGS</p>
        <ul className="flex flex-wrap lg:flex-col mb-4">
          {stats?.data?.tags?.map((tag, index) => {
            return (
              <li key={index}>
                <NavLink
                  to={`/dashboard?tag=${tag.tag}`}
                  className="text-[12px] w-full flex justify-between hover:bg-surface-container text-on-background/70 hover:text-on-background p-2 rounded-sm"
                >
                  <span>#{tag.tag}</span>
                  <span className="font-mono text-xs text-on-background/50">
                    {tag.count}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="text-[13px] border-t border-outline-variant py-2">
        <div className="flex p-2 gap-2">
          <div className="size-10">
            <img
              src={profileImage || '/default.png'}
              alt="avatar"
              className="w-full h-full rounded-full object-center object-cover"
            />
          </div>

          <div className="flex flex-col text">
            <span className="text-on-background">{user?.data?.name}</span>
            <span className="text-on-background/70">{user?.data?.email}</span>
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
