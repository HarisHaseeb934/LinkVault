const Alert = ({message}) => {
  return (
    <div className="absolute z-20 bg-white top-10 right-0 transition-discrete starting:opacity-0 opacity-100 transition-all starting:translate-x-10 text-error text-sm border-l-5 p-2">{message}</div>
  )
}

export default Alert