import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../../components/layout/AppLayout'
import { Login } from '../../features/auth/Login'
import { Dashboard } from '../../features/dashboard/Dashboard'
import { Assignments } from '../../features/assignments/Assignments'
import { Library } from '../../features/library/Library'
import { Assessment } from '../../features/assessments/Assessment'
import { Editor } from '../../features/code-editor/Editor'
import { Progress } from '../../features/progress/Progress'
import { CameraSubmission } from '../../features/camera-submission/Submission'
import { Classroom } from '../../features/classroom/Classroom'
export function AppRouter() {
  return (
    <HashRouter><Routes>
      <Route path="/masuk" element={<Login />} />
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="kelas" element={<Classroom />} />
        <Route path="tugas" element={<Assignments />} />
        <Route path="tugas/:id" element={<CameraSubmission />} />
        <Route path="pustaka" element={<Library />} />
        <Route path="editor" element={<Editor />} />
        <Route path="asesmen" element={<Assessment />} />
        <Route path="progres" element={<Progress />} />
      </Route>
    </Routes></HashRouter>)
}
