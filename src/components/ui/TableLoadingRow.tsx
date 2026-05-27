import { Spinner } from "../Spnnier";

type TableLoadingRowProps = {
  colSpan: number;
};

export const TableLoadingRow = ({ colSpan }: TableLoadingRowProps) => {
  return (
    <tr>
      <td colSpan={colSpan} className="py-10">
        <div className="flex items-center justify-center">
          <Spinner />
        </div>
      </td>
    </tr>
  );
};
