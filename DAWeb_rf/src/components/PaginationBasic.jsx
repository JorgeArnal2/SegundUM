import Pagination from "react-bootstrap/Pagination";

const PaginationBasic = ({ currentPage = 1, totalPages = 5, onPageChange }) => {
  const items = [];

  for (let number = 1; number <= totalPages; number++) {
    items.push(
      <Pagination.Item
        key={number}
        active={number === currentPage}
        onClick={() => onPageChange && onPageChange(number)}
      >
        {number}
      </Pagination.Item>,
    );
  }

  return (
    <Pagination className="justify-content-center my-4">
      <Pagination.Prev
        disabled={currentPage === 1}
        onClick={() => onPageChange && onPageChange(currentPage - 1)}
      />
      {items}
      <Pagination.Next
        disabled={currentPage === totalPages}
        onClick={() => onPageChange && onPageChange(currentPage + 1)}
      />
    </Pagination>
  );
};

export default PaginationBasic;
