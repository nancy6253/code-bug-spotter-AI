import * as vscode from 'vscode';
import fetch from 'node-fetch';

const diagnosticCollection = vscode.languages.createDiagnosticCollection("bugSpotter");

export function activate(context: vscode.ExtensionContext) {
    let disposable = vscode.commands.registerCommand('bugSpotter.analyzeFile', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage("No active editor found.");
            return;
        }

        const document = editor.document;
        const code = document.getText();

        try {
            const response = await fetch("http://localhost:8000/spot-bugs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code }),
            });

            const data = await response.json();
            console.log("Bug Spotter response:", data);

            const diagnostics: vscode.Diagnostic[] = [];

            if (data.result) {
                const lines = data.result.split("\n");

                for (const line of lines) {
                    const match = line.match(/^line:(\d+):\s*(.+)$/);
                    if (match) {
                        const lineNum = parseInt(match[1], 10) - 1;
                        const message = match[2];

                        const range = new vscode.Range(
                            new vscode.Position(lineNum, 0),
                            new vscode.Position(lineNum, 100) // full line (or adjust to length if needed)
                        );

                        const diagnostic = new vscode.Diagnostic(
                            range,
                            message,
                            vscode.DiagnosticSeverity.Warning
                        );

                        diagnostics.push(diagnostic);
                    }
                }

                diagnosticCollection.set(document.uri, diagnostics);

                if (diagnostics.length === 0) {
                    vscode.window.showInformationMessage("Bug Spotter: No bugs found.");
                } else {
                    vscode.window.showInformationMessage(`Bug Spotter: Found ${diagnostics.length} potential issue(s).`);
                }
            } else if (data.error) {
                vscode.window.showErrorMessage(`Bug Spotter error: ${data.error}`);
            }
        } catch (err: any) {
            console.error("Bug Spotter fetch error:", err);
            vscode.window.showErrorMessage(`Bug Spotter request failed: ${err.message}`);
        }
    });

    context.subscriptions.push(disposable);
    context.subscriptions.push(diagnosticCollection);
}

export function deactivate() {
    diagnosticCollection.clear();
    diagnosticCollection.dispose();
}
