import { useRef, useState, type FormEvent } from "react";
import "./CustomPDFViewer.css";
import { SpecialZoomLevel, Viewer, Worker } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import { File } from "lucide-react";
import toast from "react-hot-toast";
import { extractDetails, parsePDF } from "../../genai/pdfParser";
import { useDispatch } from "react-redux";
import { updateUser } from "../../store/userSlice";
import { useNavigate } from "react-router-dom";

const CustomPDFViewer = () => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleFileChange = () => {
    setFileUrl(null);
    if (fileRef.current != null && fileRef.current.files != null) {
      const file = fileRef.current.files[0];
      if (file.type !== "application/pdf") {
        toast.error("Please upload a PDF file");
        return;
      }

      const url = URL.createObjectURL(file);
      setFileUrl(url);
    }
  };

  const submitResume = async (e: FormEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    try {
      if (!fileRef.current) throw new Error("Please upload a file");
      if (fileRef.current.files) {
        const text = await toast.promise(parsePDF(fileRef.current.files[0]), {
          loading: "Parsing your resume...",
          success: <b>Resume parsed!</b>,
          error: <b>Count not complete your request, try again</b>,
        });

        const userDetails = await toast.promise(extractDetails(text), {
          loading: "extracting user details",
          success: <b>Successful!</b>,
          error: <b>Count not comple your request, try again</b>,
        });

        dispatch(updateUser(userDetails));

        await new Promise((resolve) => setTimeout(resolve, 100));

        navigate("/chat");
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      }
    }
  };

  return (
    <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js">
      <input onChange={handleFileChange} ref={fileRef} type="file" hidden />
      <div className="pdf_root">
        <div className="pdf_viewer">
          {fileUrl != null && (
            <Viewer
              //   style={{ borderRadius: "12px" }}
              fileUrl={fileUrl}
              defaultScale={SpecialZoomLevel.PageFit}
            />
          )}
          <div
            onClick={() => fileRef.current && fileRef.current.click()}
            className={`pdf_overlay ${fileUrl ? "uploaded" : ""}`}
          >
            <div className="file_icon">
              <File size={"100%"} />
            </div>
            <div className="pdf_info">
              {fileUrl ? "Change resume" : " Upload your resume"}
            </div>
            {fileUrl && (
              <button onClick={submitResume} className="btn_continue">
                continue
              </button>
            )}
          </div>
        </div>
      </div>
    </Worker>
  );
};

export default CustomPDFViewer;
