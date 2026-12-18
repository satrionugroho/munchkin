import { Cell, Row, Header, HeaderCell, Table as ReactTable, Body, HeaderRow, TableNode } from '@table-library/react-table-library/table'
import { PaginationLayoutProps, TableColumn, TableProps } from '../interface'
import { useEffect, useState } from 'react'


function PaginationLayout<T extends TableNode>({ info, skip, pagination }: PaginationLayoutProps<T>) {

  if (skip) return (
    <div className='w-full mt-4 flex justify-between'>
      <div>Show {info.current} of {info.totalPage}</div>
      <div className='join'>
        {Array.from({ length: 2 }, (_, i) => (
          <button type="button" onClick={() => pagination?.fns.onSetPage(i + 1)} className={`join-item btn btn-md ${i + 1 === info.current ? 'btn-active' : ''}`}>{i + 1}</button>
        ))}
        <button type="button" className={`join-item btn btn-md btn-disabled`}>...</button>
        {Array.from({ length: 2 }, (_, i) => (
          <button type="button" onClick={() => pagination?.fns.onSetPage(info.totalPage - (i + 1))} className={`join-item btn btn-md ${i + 1 === info.current ? 'btn-active' : ''}`}>{info.totalPage - (i + 1)}</button>
        ))}
      </div>
    </div>
  )

  return (
    <div className='w-full flex justify-between'>
      <div>Show {info.current} of {info.totalPage}</div>
      <div className='join'>
        {Array.from({ length: info.totalPage }, (_, i) => (
          <button type="button" onClick={() => pagination?.fns.onSetPage(i + 1)} className={`join-item btn btn-md ${i + 1 === info.current ? 'btn-active' : ''}`}>{i + 1}</button>
        ))}
      </div>
    </div>
  )
}

export default function Table<T extends TableNode>({ data, columns, pagination, sort, pageInfo }: TableProps<T>) {
  const maxPaginationButtons = 5
  const [shouldSkip, setSkip] = useState<boolean>(false)

  useEffect(() => {
    if (pageInfo && pageInfo.totalPage > maxPaginationButtons) {
      setSkip(true)
    }
  }, [])

  return (
    <ReactTable data={data} sort={sort} pagination={pagination}>
      {(tableList: any) => (
        <>
          <Header className="bg-base-100 flex">
            <HeaderRow className='bg-base-100!'>
              {columns.map((c: TableColumn) => (
                <HeaderCell className="px-3! py-2!" key={c.id} sortKey={`sortK_${c.id}`}>{c.label}</HeaderCell>
              ))}
            </HeaderRow>
          </Header>
          <Body>
            {tableList.map((item: any, index: number) => (
              <Row key={index} item={item} className='bg-base-100!'>
                {columns.map((c: TableColumn) => (
                  <Cell className='p-4!' key={`${item.id}-${c.id}`}>{c.renderCell(item)}</Cell>
                ))}
              </Row>
            ))}
          </Body>

          {pageInfo && (
            <PaginationLayout skip={shouldSkip} info={pageInfo} pagination={pagination} />
          )}
        </>
      )}
    </ReactTable>
  )
}
