import { useRef, useState } from "react";
import Card from "../components/Card";
import Dialog from "../components/Dialog";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getLinks } from "../api/axiosClient";
import { Loader } from "../components/Loader";

const Dashboard = () => {
  const [edit, setEdit] = useState({
    url: "",
    title: "",
    tags: [],
    note: "",
    isFavorite: true,
  });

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
    q: searchParams.get("q") || undefined,
  };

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
    <main className="bg-background w-full divide-y min-h-screen relative overflow-hidden divide-outline-variant flex flex-col">
      <Header handleModalOpen={handleModalOpen} />
      <div className="p-5 flex-1">
        <div className="font-display flex justify-between items-baseline">
          <h2 className="text-on-background text-lg">All Links</h2>
          <span className="text-on-background/50 text-xs font-mono">
            {links?.data?.totalLinks || 0} resources
          </span>
        </div>

        {isPending && <Loader />}

        {!isPending && !isError && links?.data?.links.length === 0 && (
          <p className="p-6 text-center text-slate-500 text-sm">
            No products found...
          </p>
        )}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 mt-3.5">
          {links?.data?.links?.map((link) => {
            return (
              <Card
                key={link._id}
                {...link}
                setEdit={setEdit}
                handleModalOpen={handleModalOpen}
              />
            );
          })}
        </div>
      </div>

      <Dialog
        dialogModal={dialogModal}
        handleModalClose={handleModalClose}
        input={edit}
        setInput={setEdit}
      />

      <Footer
        page={links?.data?.page}
        totalPage={links?.data?.totalPages}
        totalLinks={links?.data?.totalLinks}
      />
    </main>
  );
};

export default Dashboard;
