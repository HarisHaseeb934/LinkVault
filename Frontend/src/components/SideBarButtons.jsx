import { NavLink } from "react-router-dom";

const SideBarButtons = ({ icon, label, stat, value }) => {
  return (
    <li>
      <NavLink
        to={`/dashboard?view=${value}`}
        className="flex text-[13px] w-full justify-between hover:bg-surface-container text-on-background/70 hover:text-on-background p-2 rounded-sm"
      >
        <span className="flex items-center gap-2">
          {icon}
          {label}
        </span>
        <span className="font-mono text-xs text-on-background/50">{stat || 0}</span>
      </NavLink>
    </li>
  );
};

export default SideBarButtons;
