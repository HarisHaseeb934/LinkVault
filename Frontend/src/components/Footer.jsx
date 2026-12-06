import Pagination from "./Pagination"

const Footer = ({page, totalPage, totalLinks}) => {
  return (
    <div className="flex flex-col sm:flex-row p-5 sm:items-center sm:justify-between gap-3">
        <div className="text-on-background/50 font-display text-xs">Showing <span className="text-on-background">1-9</span> of <span className="text-on-background">{totalLinks}</span> links</div>
        <Pagination currentPage={page} totalPages={totalPage}/>
    </div>
  )
}

export default Footer