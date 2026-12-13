import UniformTypeIdentifiers
import WebKit

/// Serves the game from the app bundle under its own scheme, because pages loaded from file URLs don't get a stable localStorage.
final class BundledFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "backyard"
    static let home = URL(string: "\(scheme)://game/index.html")!

    private let folder = Bundle.main.resourceURL!.appending(path: "web")

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url,
              let data = try? Data(contentsOf: folder.appending(path: url.lastPathComponent)) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        let type = UTType(filenameExtension: url.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        let headers = ["Content-Type": type, "Content-Length": "\(data.count)", "Access-Control-Allow-Origin": "*"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
