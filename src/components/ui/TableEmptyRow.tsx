type TableEmptyRowProps = {
  colSpan: number;
  message: string;
};

export const TableEmptyRow = ({
  colSpan,
  message,
}: TableEmptyRowProps) => {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-4 py-8 text-center text-sm text-[var(--color-text-secondary)]"
      >
        {message}
      </td>
    </tr>
  );
};
