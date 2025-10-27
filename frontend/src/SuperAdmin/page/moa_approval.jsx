"use client"

import { useState } from "react"
import Header from "../components/Header"
import SideBar from "../components/Sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
    Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, } from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Eye, Download, Search, Filter, Edit, CheckCircle, XCircle } from "lucide-react"

const mockMOAs = [
    {
        id: "1",
        senderName: "John Smith",
        senderEmail: "john.smith@techcorp.com",
        senderCompany: "TechCorp Solutions",
        fileName: "TechCorp_MOA_2024.pdf",
        fileUrl: "/placeholder.pdf",
        submissionDate: "2024-01-15",
        status: "pending",
        description: "Partnership agreement for software development services",
    },
    {
        id: "2",
        senderName: "Sarah Johnson",
        senderEmail: "sarah.j@innovatelab.com",
        senderCompany: "InnovateLab Inc.",
        fileName: "InnovateLab_Partnership_Agreement.pdf",
        fileUrl: "/placeholder.pdf",
        submissionDate: "2024-01-12",
        status: "approved",
        description: "Research and development collaboration agreement",
    },
    {
        id: "3",
        senderName: "Michael Chen",
        senderEmail: "m.chen@globalventures.com",
        senderCompany: "Global Ventures Ltd.",
        fileName: "GlobalVentures_MOA_Draft.pdf",
        fileUrl: "/placeholder.pdf",
        submissionDate: "2024-01-10",
        status: "for-revisions",
        description: "Investment partnership memorandum",
    },
    {
        id: "4",
        senderName: "Emily Rodriguez",
        senderEmail: "emily.r@creativeagency.com",
        senderCompany: "Creative Agency Pro",
        fileName: "CreativeAgency_Service_Agreement.pdf",
        fileUrl: "/placeholder.pdf",
        submissionDate: "2024-01-08",
        status: "declined",
        description: "Marketing services partnership proposal",
    },
    {
        id: "5",
        senderName: "David Wilson",
        senderEmail: "d.wilson@futuretech.com",
        senderCompany: "FutureTech Systems",
        fileName: "FutureTech_Collaboration_MOA.pdf",
        fileUrl: "/placeholder.pdf",
        submissionDate: "2024-01-05",
        status: "pending",
        description: "Technology integration partnership",
    },
]

export default function MOADashboard() {
    const [moaList, setMoaList] = useState(mockMOAs)
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [selectedMOA, setSelectedMOA] = useState(null)

    // Toast state: array of { id, title, description, duration }
    const [toasts, setToasts] = useState([])

    // Show toast helper
    const showToast = ({ title, description, duration = 3000 }) => {
        const id = Date.now()
        setToasts((prev) => [...prev, { id, title, description, duration }])
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id))
        }, duration)
    }

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { label: "Pending", variant: "secondary" },
            approved: { label: "Approved", variant: "default" },
            "for-revisions": { label: "For Revisions", variant: "destructive" },
            declined: { label: "Declined", variant: "outline" },
        }
        const config = statusConfig[status]
        return <Badge variant={config.variant}>{config.label}</Badge>
    }

    const updateMOAStatus = (id, newStatus, senderName) => {
        setMoaList((prev) =>
            prev.map((moa) =>
                moa.id === id ? { ...moa, status: newStatus } : moa
            )
        )
        const statusMessages = {
            approved: `MOA from ${senderName} has been approved successfully.`,
            "for-revisions": `MOA from ${senderName} has been marked for revisions.`,
            declined: `MOA from ${senderName} has been declined.`,
        }
        showToast({
            title: "Status Updated",
            description: statusMessages[newStatus],
            duration: 3000,
        })
    }

    const filteredMOAs = moaList.filter((moa) => {
        const matchesSearch =
            moa.senderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            moa.senderCompany.toLowerCase().includes(searchTerm.toLowerCase()) ||
            moa.fileName.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesStatus = statusFilter === "all" || moa.status === statusFilter

        return matchesSearch && matchesStatus
    })

    const getInitials = (name) => {
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
    }

    const ActionButton = ({
        moa,
        action,
        icon: Icon,
        variant,
        title,
        description,
    }) => (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant={variant} size="sm" className="h-8 w-8 p-0">
                    <Icon className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {description}
                        <br />
                        <br />
                        <strong>Sender:</strong> {moa.senderName} ({moa.senderCompany})
                        <br />
                        <strong>File:</strong> {moa.fileName}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => updateMOAStatus(moa.id, action, moa.senderName)}>Confirm</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )

    return (
        <div className="flex flex-col h-screen">
            <Header />

            <div className="flex flex-1">
                <SideBar />
                <div>
                    <div className="container mx-auto p-6 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-2xl font-bold">MOA Submissions Dashboard</CardTitle>
                                <CardDescription>Manage and review Memorandum of Agreement submissions from partners</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {/* Search and Filter Controls */}
                                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                                    <div className="relative flex-1">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                        <Input
                                            placeholder="Search by sender name, company, or file name..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Filter className="h-4 w-4 text-gray-400" />
                                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue placeholder="Filter by status" />
                                            </SelectTrigger>
                                            <SelectContent className="bg-white">
                                                <SelectItem value="all">All Status</SelectItem>
                                                <SelectItem value="pending">Pending</SelectItem>
                                                <SelectItem value="approved">Approved</SelectItem>
                                                <SelectItem value="for-revisions">For Revisions</SelectItem>
                                                <SelectItem value="declined">Declined</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                {/* MOA Table */}
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Sender</TableHead>
                                                <TableHead>Company</TableHead>
                                                <TableHead>File</TableHead>
                                                <TableHead>Submission Date</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredMOAs.map((moa) => (
                                                <TableRow key={moa.id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="h-8 w-8">
                                                                <AvatarImage src={`/placeholder.svg?height=32&width=32`} />
                                                                <AvatarFallback className="text-xs">{getInitials(moa.senderName)}</AvatarFallback>
                                                            </Avatar>
                                                            <div>
                                                                <div className="font-medium">{moa.senderName}</div>
                                                                <div className="text-sm text-muted-foreground">{moa.senderEmail}</div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-medium">{moa.senderCompany}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm">{moa.fileName}</span>
                                                            <Dialog>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="ghost" size="sm" onClick={() => setSelectedMOA(moa)}>
                                                                        <Eye className="h-4 w-4" />
                                                                    </Button>
                                                                </DialogTrigger>
                                                                <DialogContent className="bg-white max-w-4xl max-h-[80vh]">
                                                                    <DialogHeader>
                                                                        <DialogTitle>MOA Document Preview</DialogTitle>
                                                                        <DialogDescription>
                                                                            {selectedMOA?.fileName} - {selectedMOA?.senderCompany}
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <div className="flex-1 bg-gray-100 rounded-lg p-8 text-center">
                                                                        <div className="text-gray-500 mb-4">
                                                                            <div className="text-6xl mb-4">📄</div>
                                                                            <p className="text-lg font-medium">{selectedMOA?.fileName}</p>
                                                                            <p className="text-sm text-muted-foreground mt-2">{selectedMOA?.description}</p>
                                                                        </div>
                                                                        <Button variant="outline" className="mt-4">
                                                                            <Download className="h-4 w-4 mr-2" />
                                                                            Download File
                                                                        </Button>
                                                                    </div>
                                                                </DialogContent>
                                                            </Dialog>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{new Date(moa.submissionDate).toLocaleDateString()}</TableCell>
                                                    <TableCell>{getStatusBadge(moa.status)}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            {moa.status !== "approved" && (
                                                                <ActionButton
                                                                    moa={moa}
                                                                    action="approved"
                                                                    icon={CheckCircle}
                                                                    variant="default"
                                                                    title="Approve MOA"
                                                                    description="Are you sure you want to approve this MOA? This action will mark the agreement as approved and notify the sender."
                                                                />
                                                            )}
                                                            {moa.status !== "for-revisions" && (
                                                                <ActionButton
                                                                    moa={moa}
                                                                    action="for-revisions"
                                                                    icon={Edit}
                                                                    variant="secondary"
                                                                    title="Request Revisions"
                                                                    description="Are you sure you want to request revisions for this MOA? The sender will be notified to make necessary changes."
                                                                />
                                                            )}
                                                            {moa.status !== "declined" && (
                                                                <ActionButton classname="bg-white"
                                                                    moa={moa}
                                                                    action="declined"
                                                                    icon={XCircle}
                                                                    variant="destructive"
                                                                    title="Decline MOA"
                                                                    description="Are you sure you want to decline this MOA? This action cannot be easily undone and the sender will be notified."
                                                                />
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>

                                {filteredMOAs.length === 0 && (
                                    <div className="text-center py-8 text-muted-foreground">
                                        No MOA submissions found matching your criteria.
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Summary Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Card>
                                <CardContent className="p-4">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {moaList.filter((m) => m.status === "pending").length}
                                    </div>
                                    <div className="text-sm text-muted-foreground">Pending Review</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-4">
                                    <div className="text-2xl font-bold text-green-600">
                                        {moaList.filter((m) => m.status === "approved").length}
                                    </div>
                                    <div className="text-sm text-muted-foreground">Approved</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="bg-white p-4">
                                    <div className="text-2xl font-bold text-orange-600">
                                        {moaList.filter((m) => m.status === "for-revisions").length}
                                    </div>
                                    <div className="text-sm text-muted-foreground">For Revisions</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-4">
                                    <div className="text-2xl font-bold text-red-600">
                                        {moaList.filter((m) => m.status === "declined").length}
                                    </div>
                                    <div className="text-sm text-muted-foreground">Declined</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Toast Container */}
                    <div className="fixed bottom-4 right-4 flex flex-col space-y-2 z-50">
                        {toasts.map(({ id, title, description }) => (
                            <div
                                key={id}
                                className="max-w-xs bg-gray-800 text-white p-4 rounded shadow-lg animate-fade-in"
                                role="alert"
                            >
                                <strong className="block font-bold">{title}</strong>
                                <p>{description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
