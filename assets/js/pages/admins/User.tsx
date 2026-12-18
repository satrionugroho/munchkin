import { useAdminWebSocket } from "../../contexts/admin_socket";
import { useQuery } from "@tanstack/react-query";

import Card from "../../components/Card";
import Loading from "../../components/Loading";
import Table from "../../components/Table"

import { useEffect, useState } from "react";
import { getTranslation } from "../../utils";
import { NavLink } from "react-router";
import { TableNode } from "@table-library/react-table-library/types/table";

import { useBoundStore } from "../../stores";
import { useNotification } from "../../contexts/notification";

function UserIDDetail({ data }: { data: any }) {
  if (data && data.id) return (
    <NavLink className="underline" to={`/admin/users/${data.id}`}>{data.id}</NavLink>
  )
}

export default function User() {
  const sock = useAdminWebSocket()
  const languages = useBoundStore((state) => state.language)
  const [columns, setColumns] = useState<any[]>([])

  const { data, isPending } = useQuery({
    queryKey: ['list_users'],
    queryFn: async () => {
      return new Promise<any>((resolve, reject) => {
        sock.admin.push('list_user', {}).receive('ok', (msg: any) => {
          resolve(msg)
          console.log({ msg })
        }).receive('error', (msg: any) => {
          console.log({ msg })
          reject(msg)
        })
      })
    }
  })

  useEffect(() => {
    if (columns.length === 0) {
      const cols = [
        { id: 'id', label: getTranslation(languages.general, "user_id"), renderCell: (item: any) => <UserIDDetail data={item} /> },
        { id: 'fullname', label: getTranslation(languages.general, "fullname"), renderCell: (item: any) => `${item.firstname} ${item.lastname}` },
        { id: 'email', label: getTranslation(languages.general, "email"), renderCell: (item: any) => item.email },
        {
          id: 'verified', label: getTranslation(languages.general, 'verified'), renderCell: (item: any) => {
            if (item.verified_at && item.verified_at !== '') return getTranslation(languages.general, "verified")
            return getTranslation(languages.general, 'not_verified')
          }
        },
        {
          id: 'subcription', label: getTranslation(languages.general, 'subscription'), renderCell: (item: any) => {
            if (item.subcription && item.subcription !== '') return getTranslation(languages.general, "subscribed")
            return getTranslation(languages.general, 'not_subscribed')
          }
        }
      ]
      setColumns(cols)
    }
  }, [])


  if (isPending) return (
    <Loading />
  )

  if (columns.length > 0) {
    return (
      <Card title="List user" description="List of registered users">
        <Table data={{ nodes: data satisfies TableNode[] }} columns={columns} />
      </Card>
    )
  }

  return (
    <div>Unused</div>
  )
}
