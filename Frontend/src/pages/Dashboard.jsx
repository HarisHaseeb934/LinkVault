import { useRef } from "react";
import Card from "../components/Card";
import Dialog from "../components/Dialog";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getLinks } from "../api/axiosClient";

const Dashboard = () => {
  const dialogModal = useRef(null);

  const handleModalOpen = () => {
    dialogModal.current.showModal();
  };

  const handleModalClose = () => {
    dialogModal.current.close();
  };

  const [searchParams, setSearchParams] = useSearchParams();
  const filter = {
    view: searchParams.get("view") || "all",
    tag: searchParams.get("tag") || undefined,
    sort: searchParams.get("sort") || "asc",
    page: searchParams.get("page") || 1,
  };
  // const view = searchParams.get("view") || "all";
  // const tag = searchParams.get("tag") || undefined;
  // const sort = searchParams.get("sort") || "asc";
  // const page = searchParams.get("page") || 1;

  const {
    data: links,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["links", filter],
    queryFn: () => getLinks(filter),
  });

  return (
    <main className="bg-background w-full divide-y divide-outline-variant flex flex-col">
      <Header handleModalOpen={handleModalOpen} />
      <div className="p-5 flex-1">
        <div className="font-display flex justify-between items-baseline">
          <h2 className="text-on-background text-lg">All Links</h2>
          <span className="text-on-background/50 text-xs font-mono">
            42 resources
          </span>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 mt-3.5">
          {links?.data?.links?.map((link) => {
            return <Card key={link._id} {...link} />;
          })}
        </div>
      </div>

      <Dialog dialogModal={dialogModal} handleModalClose={handleModalClose} />

      <Footer page={links?.data?.page} totalPage={links?.data?.totalPages}/>
    </main>
  );
};

export default Dashboard;
