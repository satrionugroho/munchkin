import { Cell, Row, Header, HeaderCell, Table as ReactTable, Body, HeaderRow } from '@table-library/react-table-library/table'
import { TableColumn } from '../../interface'

export default function Table({ data, columns }: { columns: any, data: any }) {
  return (
    <ReactTable data={data}>
      {(tableList: any) => (
        <>
          <Header className="bg-base-100 flex">
            <HeaderRow className='bg-base-100!'>
              {columns.map((c: TableColumn) => (
                <HeaderCell className="px-3! py-2!" key={c.id}>{c.label}</HeaderCell>
              ))}
            </HeaderRow>
          </Header>
          <Body>
            {tableList.map((item: any, index: number) => (
              <Row key={index} item={item} className='bg-base-100!'>
                {columns.map((c: TableColumn) => (
                  <Cell className='px-3! py-3!' key={`${item.id}-${c.id}`}>{c.renderCell(item)}</Cell>
                ))}
              </Row>
            ))}
          </Body>
        </>
      )}
    </ReactTable>
  )
}
