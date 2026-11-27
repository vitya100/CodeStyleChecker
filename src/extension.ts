import * as vscode from 'vscode';
import * as ts from 'typescript';

const STYLE_KEY = 'codestylechecker.namingStyle';

const STYLES = [
    'CamelCase',
    'snake_case',
    'SCREAMING_SNAKE_CASE'
] as const;

type NamingStyle = typeof STYLES[number];

type IdentifierInfo = {
    name: string;
    type: string;
    line: number;
};

function isValidName(
    name: string,
    type: string,
    style: NamingStyle
): boolean {
    if (type === 'константа') {
        return /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/.test(name);
    }

    if (style === 'CamelCase') {
        if (type === 'класс') {
            return /^[A-Z][a-zA-Z0-9]*$/.test(name);
        }

        return /^[a-z][a-zA-Z0-9]*$/.test(name);
    }

    if (style === 'snake_case') {
        return /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/.test(name);
    }

    return /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/.test(name);
}

function analyzeFile(document: vscode.TextDocument): IdentifierInfo[] {
    const sourceFile = ts.createSourceFile(
        document.fileName,
        document.getText(),
        ts.ScriptTarget.Latest,
        true
    );

    const identifiers: IdentifierInfo[] = [];

    function addIdentifier(
        name: string,
        type: string,
        node: ts.Node
    ) {
        const position = sourceFile.getLineAndCharacterOfPosition(
            node.getStart(sourceFile)
        );

        identifiers.push({
            name,
            type,
            line: position.line + 1
        });
    }

    function visit(node: ts.Node) {
        if (ts.isVariableDeclaration(node) &&
            ts.isIdentifier(node.name)) {

            const declarationList = node.parent;
            let type = 'переменная';

            if (ts.isVariableDeclarationList(declarationList)) {
                if (declarationList.flags & ts.NodeFlags.Const) {
                    type = 'константа';
                }
            }

            addIdentifier(node.name.text, type, node.name);
        }

        if (ts.isFunctionDeclaration(node) && node.name) {
            addIdentifier(node.name.text, 'функция', node.name);
        }

        if (ts.isClassDeclaration(node) && node.name) {
            addIdentifier(node.name.text, 'класс', node.name);
        }

        ts.forEachChild(node, visit);
    }

    visit(sourceFile);

    return identifiers;
}

export function activate(context: vscode.ExtensionContext) {
    const diagnostics = vscode.languages.createDiagnosticCollection(
        'codestylechecker'
    );

    const selectStyle = vscode.commands.registerCommand(
        'codestylechecker.selectStyle',
        async () => {
            const selected = await vscode.window.showQuickPick(
                [...STYLES],
                { placeHolder: 'Выберите стиль именования' }
            );

            if (!selected) {
                return;
            }

            await context.globalState.update(STYLE_KEY, selected);

            vscode.window.showInformationMessage(
                `Выбран стиль: ${selected}`
            );
        }
    );

    const checkCodeStyle = vscode.commands.registerCommand(
        'codestylechecker.checkCodeStyle',
        async () => {
            const editor = vscode.window.activeTextEditor;

            if (!editor) {
                vscode.window.showWarningMessage(
                    'Нет открытого файла для проверки!'
                );
                return;
            }

            const document = editor.document;
            const style = context.globalState.get<NamingStyle>(
                STYLE_KEY,
                'CamelCase'
            );

            const identifiers = analyzeFile(document);
            const problems: vscode.Diagnostic[] = [];

            for (const identifier of identifiers) {
                if (!isValidName(
                    identifier.name,
                    identifier.type,
                    style
                )) {
                    const line = identifier.line - 1;

                    const startPosition = document.lineAt(line).text.indexOf(
						identifier.name
					);

					const diagnostic = new vscode.Diagnostic(
						new vscode.Range(
							line,
							startPosition,
							line,
							startPosition + identifier.name.length
						),
						`Имя "${identifier.name}" не соответствует стилю ${style}. Тип: ${identifier.type}.`,
						vscode.DiagnosticSeverity.Warning
					);

                    diagnostic.source = 'CodeStyleChecker';
                    problems.push(diagnostic);
                }
            }

            diagnostics.set(document.uri, problems);

            if (problems.length === 0) {
                vscode.window.showInformationMessage(
                    `Проверка завершена. Нарушений не найдено. Стиль: ${style}`
                );
            } else {
                vscode.window.showWarningMessage(
                    `Проверка завершена. Найдено нарушений: ${problems.length}. Стиль: ${style}`
                );
            }
        }
    );

    context.subscriptions.push(
        selectStyle,
        checkCodeStyle,
        diagnostics
    );
}

export function deactivate() {}
